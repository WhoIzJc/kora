import { koraImg } from './kora.js';
import { dealBanner } from './deals.js';
import { tokensToday, TOKEN_DAY_CAP } from './store.js';
import { seasonShop } from './events.js';
import { themeShop } from './themes.js';
import { cosShop } from './shop.js';
// Kapselautomat: Bilder liegen verschlüsselt in public/capsules/ (siehe tools/capsules.mjs).
// Erst mit dem Gruppen-Passwort werden sie hier auf dem Handy entschlüsselt.
import { loadState, saveState } from './store.js';
import { koraBubble } from './kora.js';
import { esc } from './util.js';
import { tradeButtons, tradePanel, tradeInbox, flowActive } from './trade.js';

export const capsuleItems = () => session.items;

// Balancing: Tagesziel ≈ 100 Tokens → etwas mehr als eine Kapsel pro vollem Tag.
// Doppelte geben einen Teil zurück, damit Pech nicht zu sehr frustet.
export const CAPSULE_COST = 75;
// Seltenheit: erst wird die Stufe gewürfelt (chance), dann ein Bild daraus.
// So bleiben die Chancen gleich, egal wie viele Bilder pro Stufe drin sind.
// Rückgabe für Doppelte ≈ 20 / 35 / 60 / 90 % des Preises (auf 5 gerundet).
const refund = (share) => Math.round((CAPSULE_COST * share) / 5) * 5;
export const RARITIES = {
  haeufig: { label: 'Häufig', icon: '·', chance: 0.6, refund: refund(0.2) },
  selten: { label: 'Selten', icon: '★', chance: 0.26, refund: refund(0.35) },
  episch: { label: 'Episch', icon: '◆', chance: 0.11, refund: refund(0.6) },
  legendaer: { label: 'Legendär', icon: '👑', chance: 0.03, refund: refund(0.9) },
};
// Kapsel-Sets (nur zum Sortieren, noch ohne Bonus)
export const SETS = {
  party: '🎉 Partynächte',
  ko: '😴 Komplett k.o.',
  nah: '🔍 Zu nah dran',
  unterwegs: '✈️ Unterwegs',
  futter: '🍜 Futter',
  peinlich: '🤡 Einfach peinlich',
};
// alte Liste kannte nur rare: true/false
const rarityOf = (item) => (RARITIES[item.rarity] ? item.rarity : item.rare ? 'selten' : 'haeufig');
const R = (item) => RARITIES[rarityOf(item)];

const PASS_KEY = 'kora-capsule-pass';
const BASE = `${import.meta.env.BASE_URL}capsules/`;
const COLORS = ['#ff6b35', '#3d8bfd', '#2ec27e', '#e64980', '#f2c14e', '#a77bff', '#4fd1c5', '#ff8fab', '#ffd166'];

// Nur für diese Sitzung im Speicher
const session = { key: null, items: null, urls: new Map(), loading: false, error: '' };
let reveal = null; // { id, duplicate } – gerade gezogene Kapsel
let busy = false; // Zieh-Animation läuft
let showCollection = false; // Sammlung erst auf Wunsch zeigen (Shop-Seite bleibt übersichtlich)

const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const getPass = () => {
  try {
    return localStorage.getItem(PASS_KEY);
  } catch {
    return null;
  }
};

async function unlock(pass) {
  const meta = await fetch(`${BASE}index.json`, { cache: 'no-cache' }).then((r) => {
    if (!r.ok) throw new Error('offline');
    return r.json();
  });
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: fromB64(meta.salt), iterations: meta.iter, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  let index;
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(meta.iv) }, key, fromB64(meta.data));
    index = JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw new Error('wrong');
  }
  session.key = key;
  session.items = index.items;
}

async function imageUrl(item) {
  if (session.urls.has(item.id)) return session.urls.get(item.id);
  const data = await fetch(BASE + item.file).then((r) => r.arrayBuffer());
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(item.iv) }, session.key, data);
  const url = URL.createObjectURL(new Blob([plain], { type: 'image/webp' }));
  session.urls.set(item.id, url);
  return url;
}

// ---------- Ansicht ----------

function machine(state, { label, disabled, hint }) {
  const spots = [
    [18, 70], [38, 74], [60, 72], [80, 68], [28, 54], [50, 56], [71, 52], [16, 38], [40, 36],
    [62, 38], [83, 42], [30, 20], [52, 22], [72, 24],
  ];
  const caps = spots
    .map(
      ([x, y], i) =>
        `<span class="capsule" style="--x:${x}%; --y:${y}%; --c:${COLORS[i % COLORS.length]}; --r:${(i * 47) % 360}deg; --i:${i}"></span>`
    )
    .join('');
  return `
    <section class="gacha ${busy ? 'is-spinning' : ''}">
      <div class="gacha-dome">${caps}<span class="gacha-shine"></span></div>
      <div class="gacha-body">
        <span class="gacha-label">KORA</span>
        <span class="gacha-knob" aria-hidden="true"></span>
        <span class="gacha-slot" aria-hidden="true">${busy ? '<span class="gacha-drop"></span>' : ''}</span>
      </div>
      <button class="gacha-btn" data-action="shop-ask" data-kind="capsule" data-id="draw" ${disabled ? 'disabled' : ''}>${label}</button>
      ${hint ? `<span class="slot-soon">${hint}</span>` : ''}
    </section>`;
}

function tokenCard(state) {
  return `
    <section class="token-card">
      <span class="token-coin" aria-hidden="true">🪙</span>
      <div>
        <strong class="token-amount">${state.tokens.toLocaleString('de-DE')}</strong>
        <span class="token-label">Tokens</span>
      </div>
      <span class="token-today ${tokensToday(state) >= TOKEN_DAY_CAP ? 'is-full' : ''}" title="Aus Quests kannst du höchstens ${TOKEN_DAY_CAP} Tokens pro Tag sammeln – Punkte gibt’s weiter unbegrenzt.">heute ${Math.min(tokensToday(state), TOKEN_DAY_CAP)} / ${TOKEN_DAY_CAP} 🪙</span>
    </section>`;
}

function lockedView(state) {
  return `
    ${tokenCard(state)}
    ${machine(state, { label: '🔒 Gesperrt', disabled: true })}
    <form class="set-card capsule-lock" data-capsule-form>
      <h3>🔐 Passwort</h3>
      <div class="set-row">
        <input class="ob-input set-input" type="password" name="pass" autocomplete="off" placeholder="Passwort" required />
        <button class="set-btn" type="submit" ${session.loading ? 'disabled' : ''}>${session.loading ? '…' : 'Öffnen'}</button>
      </div>
      ${session.error ? `<p class="gate-err">${session.error}</p>` : ''}
      <p>Hier musst du für unsere Privatsphäre ein Passwort eingeben. Frag dazu Jesse, damit er es dir geben kann.</p>
    </form>`;
}

// Lieblingsbilder (max. 3) – erscheinen im Profil, das die Freunde sehen
export const FAV_MAX = 3;
export const favsOf = (state) => (Array.isArray(state.favs) ? state.favs : []).filter((id) => state.capsules?.[id] > 0).slice(0, FAV_MAX);

// Kleines Kapselbild für fremde Profile (nur Kapseln, die es wirklich gibt)
export function capsuleThumb(id) {
  if (!session.items) return '<span class="cap-cell is-empty">⏳</span>';
  const item = session.items.find((i) => i.id === id);
  if (!item) return '';
  return `<span class="cap-cell is-${rarityOf(item)} prof-fav"><img data-capsule-img="${item.id}" alt=""${focusStyle(item)} /><small>${R(item).icon} ${esc(item.title)}</small></span>`;
}

function revealCard() {
  if (!reveal) return '';
  const item = session.items?.find((i) => i.id === reveal.id);
  if (!item) return '';
  const r = R(item);
  const status = reveal.view ? '' : reveal.duplicate ? `Doppelt · +${r.refund} 🪙 zurück` : '✨ Neu!';
  return `
    <section class="capsule-reveal is-${rarityOf(item)}">
      <span class="capsule-tag">${r.icon} ${r.label}${status ? ` · ${status}` : ''}</span>
      <img data-capsule-img="${item.id}" alt="" />
      <h3>${esc(item.title)}</h3>
      ${loadState().capsules?.[item.id] > 0 ? favButton(item.id) : ''}
      ${tradeButtons(item.id, loadState().capsules?.[item.id] > 0)}
      <button class="set-btn" data-action="capsule-close">Weiter</button>
    </section>`;
}

const focusStyle = (i) => (Array.isArray(i.focus) ? ` style="object-position:${Number(i.focus[0])}% ${Number(i.focus[1])}%"` : '');

function favButton(id) {
  const on = favsOf(loadState()).includes(id);
  return `<button class="set-btn cap-fav-btn ${on ? 'is-on' : ''}" data-action="capsule-fav" data-capsule="${id}">${on ? '★ Favorit – antippen zum Entfernen' : '☆ Als Favorit fürs Profil'}</button>`;
}

// Kleines Bild einer Kapsel (z. B. bei Tauschangeboten) – ohne Klick
export function capsuleMini(id) {
  const item = session.items?.find((i) => i.id === id);
  if (!item) return '<span class="cap-cell is-empty cap-mini">?</span>';
  return `<span class="cap-cell is-${rarityOf(item)} cap-mini"><img data-capsule-img="${item.id}" alt=""${focusStyle(item)} /></span>`;
}

export function capCell(i, owned, action = 'capsule-show') {
  return owned[i.id]
    ? `<button class="cap-cell is-${rarityOf(i)}" data-action="${action}" data-capsule="${i.id}">
        <img data-capsule-img="${i.id}" alt=""${focusStyle(i)} />
        ${owned[i.id] > 1 ? `<span class="cap-count">×${owned[i.id]}</span>` : ''}
        ${favsOf(loadState()).includes(i.id) ? '<span class="cap-star">★</span>' : ''}
      </button>`
    : `<span class="cap-cell is-empty is-${rarityOf(i)}">${rarityOf(i) === 'haeufig' ? '?' : R(i).icon}</span>`;
}

function collection(state) {
  const owned = state.capsules || {};
  const items = session.items || [];
  if (!items.length) return '';
  const have = items.filter((i) => owned[i.id]).length;
  if (!showCollection) {
    return `<button class="shop-collection" data-action="capsule-collection">
      <span>🗂️</span><span><strong>Deine Sammlung</strong><small>${have} / ${items.length} Kapseln · antippen zum Ansehen</small></span><span>›</span>
    </button>`;
  }
  // Nach Sets gruppiert, darin nach Seltenheit (Legendär zuerst)
  const order = Object.keys(RARITIES).reverse();
  const groups = [...Object.keys(SETS), '']
    .map((setId) => {
      const list = items
        .filter((i) => (SETS[i.set] ? i.set : '') === setId)
        .sort((a, b) => order.indexOf(rarityOf(a)) - order.indexOf(rarityOf(b)));
      if (!list.length) return '';
      const got = list.filter((i) => owned[i.id]).length;
      return `
        <h3 class="cap-set">${setId ? SETS[setId] : '✨ Sonstige'} <span class="tab-sub">${got} / ${list.length}${got === list.length ? ' ✅' : ''}</span></h3>
        <div class="cap-grid">${list.map((i) => capCell(i, owned)).join('')}</div>`;
    })
    .join('');
  const odds = Object.values(RARITIES)
    .map((r) => `${r.icon} ${r.label} ${Math.round(r.chance * 100)} %`)
    .join(' · ');
  return `
    <h2 class="section-title section-gap">Deine Sammlung <span class="tab-sub">${have} / ${items.length}</span> <button class="cap-hide" data-action="capsule-collection">Zuklappen</button></h2>
    ${groups}
    <p class="cap-odds">${odds}</p>`;
}

export function capsulesView(state) {
  const pass = getPass();
  let body;
  if (!pass || (!session.items && session.error)) {
    body = lockedView(state);
  } else if (!session.items) {
    body = `${tokenCard(state)}${machine(state, { label: 'Lade …', disabled: true })}<span data-capsule-boot></span>`;
  } else {
    const empty = !session.items.length;
    const poor = state.tokens < CAPSULE_COST;
    body = `
      ${flowActive() ? tradePanel(state) : revealCard()}
      ${tokenCard(state)}
      ${machine(state, {
        label: busy ? '…' : `Kapsel ziehen · ${CAPSULE_COST} 🪙`,
        disabled: empty || poor || busy,
        hint: empty ? 'Jesse befüllt den Automaten gerade 🫧' : poor ? `Noch ${CAPSULE_COST - state.tokens} Tokens – sammel weiter!` : '',
      })}
      ${tradeInbox(state)}
      ${collection(state)}`;
  }
  return `
    <div class="tab-page">
      <header class="tab-head">
        <h1 class="page-title">Shop</h1>
        <span class="tab-sub">Kapseln, Farben, Kreis-Designs, Abzeichen & mehr – mit deinen Tokens</span>
      </header>
      ${body}
      ${dealBanner(state, koraImg)}
      ${seasonShop(state)}
      ${themeShop(state)}
      ${cosShop(state)}
      ${koraBubble({ mood: 'wink', text: 'Was hier rauskommt, bleibt unter uns 🤫 Für jeden Punkt bekommst du einen Token.' }, true)}
      <section class="info-card">
        <h3>Punkte oder Tokens?</h3>
        <p><strong>Punkte</strong> bleiben für immer – sie zählen für Level, Rang und Stats.</p>
        <p><strong>Tokens</strong> bekommst du genauso viele dazu. Die gibst du hier im Shop aus – für Kapseln, Designs und Geschenke an Freunde. Deine Punkte verlierst du dabei nie.</p>
      </section>
    </div>`;
}

// ---------- Nach dem Zeichnen: Bilder entschlüsseln / Passwort prüfen ----------

export function hydrateCapsules(root, render) {
  if (root.querySelector('[data-capsule-boot]') && !session.loading) {
    session.loading = true;
    unlock(getPass())
      .catch((err) => {
        session.error = err.message === 'wrong' ? 'Das gespeicherte Passwort passt nicht mehr – frag Jesse nach dem neuen.' : 'Keine Verbindung – versuch’s gleich nochmal.';
      })
      .finally(() => {
        session.loading = false;
        render();
      });
    return;
  }
  if (!session.items && !session.loading && getPass() && root.querySelector('[data-capsule-need]')) {
    session.loading = true;
    unlock(getPass())
      .catch(() => {})
      .finally(() => {
        session.loading = false;
        if (session.items) render();
      });
  }
  for (const img of root.querySelectorAll('img[data-capsule-img]')) {
    const item = session.items?.find((i) => i.id === img.dataset.capsuleImg);
    if (item) imageUrl(item).then((url) => (img.src = url)).catch(() => {});
  }
}

export async function capsuleSubmit(form, { render, showToast }) {
  const pass = String(new FormData(form).get('pass') || '');
  if (!pass || session.loading) return;
  session.loading = true;
  session.error = '';
  render();
  try {
    await unlock(pass);
    localStorage.setItem(PASS_KEY, pass);
    showToast('<strong>Offen!</strong> Willkommen im Geheimclub 🤫', { mood: 'wink' });
  } catch (err) {
    session.error = err.message === 'wrong' ? 'Falsches Passwort 🙈' : 'Keine Verbindung – versuch’s gleich nochmal.';
  }
  session.loading = false;
  render();
}

function drawItem(items) {
  // Nur Stufen, die auch Bilder haben (Chancen werden darauf hochgerechnet)
  const tiers = Object.entries(RARITIES).filter(([k]) => items.some((i) => rarityOf(i) === k));
  let r = Math.random() * tiers.reduce((a, [, t]) => a + t.chance, 0);
  let tier = tiers[tiers.length - 1][0];
  for (const [k, t] of tiers) {
    r -= t.chance;
    if (r <= 0) {
      tier = k;
      break;
    }
  }
  const pool = items.filter((i) => rarityOf(i) === tier);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function capsuleAction(btn, { render, showToast }) {
  switch (btn.dataset.action) {
    case 'capsule-fav': {
      const st = loadState();
      const id = btn.dataset.capsule;
      if (!st.capsules?.[id]) return;
      const favs = favsOf(st);
      if (favs.includes(id)) st.favs = favs.filter((x) => x !== id);
      else if (favs.length >= FAV_MAX) {
        showToast?.(`Du hast schon ${FAV_MAX} Favoriten – entferne erst einen ★`, { mood: 'question' });
        return;
      } else st.favs = [...favs, id];
      saveState(st);
      if (!favs.includes(id)) showToast?.(`<strong>Favorit gespeichert!</strong> ${st.favs.length} / ${FAV_MAX} – deine Freunde sehen ihn in deinem Profil`, { mood: 'love' });
      render();
      return;
    }
    case 'capsule-collection':
      showCollection = !showCollection;
      render();
      break;
    case 'capsule-draw': {
      const state = loadState();
      if (busy || !session.items?.length || state.tokens < CAPSULE_COST) return;
      const item = drawItem(session.items);
      if (!state.capsules || typeof state.capsules !== 'object') state.capsules = {};
      const duplicate = Boolean(state.capsules[item.id]);
      state.tokens -= CAPSULE_COST;
      if (duplicate) state.tokens += R(item).refund;
      state.capsules[item.id] = (state.capsules[item.id] || 0) + 1;
      saveState(state);
      // Bild schon mal entschlüsseln, während die Kapsel fällt
      imageUrl(item).catch(() => {});
      busy = true;
      render();
      setTimeout(() => {
        busy = false;
        reveal = { id: item.id, duplicate };
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 1300);
      return;
    }
    case 'capsule-show':
      reveal = { id: btn.dataset.capsule, duplicate: false, view: true };
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    case 'capsule-close':
      reveal = null;
      render();
  }
}
