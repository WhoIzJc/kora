import { koraImg } from './kora.js';
import { dealBanner } from './deals.js';
import { tokensToday, TOKEN_DAY_CAP } from './store.js';
import { seasonShop } from './events.js';
import { themeShop } from './themes.js';
import { cosShop } from './shop.js';
// Zwei Kapselautomaten: Bilder liegen verschlüsselt in public/capsules/ bzw. public/capsules-ss/
// (siehe tools/capsules.mjs). Erst mit dem Gruppen-Passwort werden sie hier auf dem Handy entschlüsselt.
// Die Kapsel-IDs sind über beide Automaten eindeutig → alles lässt sich untereinander tauschen.
import { loadState, saveState } from './store.js';
import { koraBubble } from './kora.js';
import { esc } from './util.js';
import { tradeButtons, tradePanel, tradeInbox, flowActive } from './trade.js';

export const capsuleItems = () => session.items;

// Balancing: Tagesziel ≈ 100 Tokens → am Super-Automaten etwas mehr als eine Kapsel pro vollem Tag.
// Der Super-Super-Automat kostet das Doppelte, dafür sind seltene Stufen deutlich wahrscheinlicher
// (Legendär 7 % statt 3 %). Doppelte geben einen Teil zurück, damit Pech nicht zu sehr frustet.
// open: false → Automat ist noch zu: nicht ziehbar, nicht in der Sammlung – nur die verpixelte Vorschau läuft.
export const MACHINES = {
  1: { name: 'Super Kapselautomat', short: 'S', icon: '🎰', label: 'SUPER', dir: 'capsules/', cost: 75, open: true },
  2: { name: 'Super Super Kapselautomat', short: 'SS', icon: '🌟', label: 'SUPER SUPER', dir: 'capsules-ss/', cost: 150, open: false },
};
// Ordner absichtlich NICHT mehr capsules2/: ältere App-Versionen kannten den Namen und hätten den Automaten sonst geöffnet.
export const isOpen = (m) => MACHINES[m]?.open !== false;
export const CAPSULE_COST = MACHINES[1].cost;
// Seltenheit: erst wird die Stufe gewürfelt (chance bzw. chance2 am Super-Super-Automaten), dann ein Bild daraus.
// So bleiben die Chancen gleich, egal wie viele Bilder pro Stufe drin sind.
// Rückgabe für Doppelte ≈ 20 / 35 / 60 / 90 % des Preises (auf 5 gerundet).
const refund = (share, m = 1) => Math.round((MACHINES[m].cost * share) / 5) * 5;
export const RARITIES = {
  haeufig: { label: 'Häufig', icon: '·', chance: 0.6, chance2: 0.42, share: 0.2 },
  selten: { label: 'Selten', icon: '★', chance: 0.26, chance2: 0.33, share: 0.35 },
  episch: { label: 'Episch', icon: '◆', chance: 0.11, chance2: 0.18, share: 0.6 },
  legendaer: { label: 'Legendär', icon: '👑', chance: 0.03, chance2: 0.07, share: 0.9 },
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
const R = (item) => {
  const r = RARITIES[rarityOf(item)];
  return { ...r, refund: refund(r.share, item.m === 2 ? 2 : 1) };
};
const machineOf = (item) => MACHINES[item?.m === 2 ? 2 : 1];
// Kennzeichnung, aus welchem Automaten ein Bild kommt (S / SS)
export const machineTag = (item) => `<span class="cap-m is-m${item?.m === 2 ? 2 : 1}" title="${machineOf(item).name}">${machineOf(item).short}</span>`;
export const rarityText = (item) => `${rarityOf(item) === 'haeufig' ? '' : `${R(item).icon} `}${R(item).label}`;

const PASS_KEY = 'kora-capsule-pass';
const ROOT = import.meta.env.BASE_URL;
const COLORS = ['#ff6b35', '#3d8bfd', '#2ec27e', '#e64980', '#f2c14e', '#a77bff', '#4fd1c5', '#ff8fab', '#ffd166'];
const COLORS2 = ['#f2c14e', '#8b5cf6', '#ffd166', '#c084fc', '#4fd1c5', '#ffe08a', '#a77bff', '#ff8fab'];

// Nur für diese Sitzung im Speicher (keys: je Automat ein Schlüssel)
const session = { keys: {}, items: null, urls: new Map(), px: new Map(), loading: false, error: '' };
let reveal = null; // { id, duplicate } – gerade gezogene Kapsel
let busy = false; // Zieh-Animation läuft: false oder Nummer des Automaten
let showCollection = false; // Sammlung erst auf Wunsch zeigen (Shop-Seite bleibt übersichtlich)

const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const getPass = () => {
  try {
    return localStorage.getItem(PASS_KEY);
  } catch {
    return null;
  }
};

async function loadIndex(dir, pass) {
  const meta = await fetch(`${ROOT}${dir}index.json`, { cache: 'no-cache' }).then((r) => {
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
  return { key, items: Array.isArray(index.items) ? index.items : [] };
}

async function unlock(pass) {
  const one = await loadIndex(MACHINES[1].dir, pass); // Passwort wird am ersten Automaten geprüft
  let two = { key: null, items: [] };
  try {
    two = await loadIndex(MACHINES[2].dir, pass);
  } catch {
    // Super-Super-Automat noch nicht befüllt (keine Liste) – dann ist er eben leer
  }
  const ids = new Set(one.items.map((i) => i.id));
  session.keys = { 1: one.key, 2: two.key };
  session.items = [...one.items.map((i) => ({ ...i, m: 1 })), ...two.items.filter((i) => !ids.has(i.id)).map((i) => ({ ...i, m: 2 }))];
}

async function imageUrl(item) {
  if (session.urls.has(item.id)) return session.urls.get(item.id);
  const m = item.m === 2 ? 2 : 1;
  const data = await fetch(ROOT + MACHINES[m].dir + item.file).then((r) => r.arrayBuffer());
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(item.iv) }, session.keys[m], data);
  const url = URL.createObjectURL(new Blob([plain], { type: 'image/webp' }));
  session.urls.set(item.id, url);
  return url;
}

// Verpixelte Mini-Version (10 × 10) für Bilder, die man noch nicht hat – das echte Bild kommt nie ins DOM
// tools/capsules.mjs legt die 10 × 10-Version gleich mit in die verschlüsselte Liste (item.px) → kein Bild-Download nötig.
const PX = 10;
const PX_OK = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;
async function pixelUrl(item) {
  if (typeof item.px === 'string' && PX_OK.test(item.px)) return item.px;
  if (session.px.has(item.id)) return session.px.get(item.id);
  const img = new Image();
  img.src = await imageUrl(item);
  await img.decode();
  const c = document.createElement('canvas');
  c.width = c.height = PX;
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const side = Math.min(w, h);
  const [fx, fy] = Array.isArray(item.focus) ? item.focus : [50, 50];
  c.getContext('2d').drawImage(img, ((w - side) * fx) / 100, ((h - side) * fy) / 100, side, side, 0, 0, PX, PX);
  const url = c.toDataURL('image/png');
  session.px.set(item.id, url);
  return url;
}

// ---------- Ansicht ----------

function machine(state, m, { label, disabled, hint }) {
  const spots = [
    [18, 70], [38, 74], [60, 72], [80, 68], [28, 54], [50, 56], [71, 52], [16, 38], [40, 36],
    [62, 38], [83, 42], [30, 20], [52, 22], [72, 24],
  ];
  const caps = spots
    .map(
      ([x, y], i) =>
        `<span class="capsule" style="--x:${x}%; --y:${y}%; --c:${(m === 2 ? COLORS2 : COLORS)[i % (m === 2 ? COLORS2 : COLORS).length]}; --r:${(i * 47) % 360}deg; --i:${i}"></span>`
    )
    .join('');
  return `
    <section class="gacha is-m${m} ${busy === m ? 'is-spinning' : ''}">
      <div class="gacha-dome">${caps}<span class="gacha-shine"></span></div>
      <div class="gacha-body">
        <span class="gacha-label">${MACHINES[m].label}</span>
        <span class="gacha-knob" aria-hidden="true"></span>
        <span class="gacha-slot" aria-hidden="true">${busy === m ? '<span class="gacha-drop"></span>' : ''}</span>
      </div>
      <button class="gacha-btn" data-action="shop-ask" data-kind="capsule" data-id="${m === 2 ? 'draw2' : 'draw'}" ${disabled ? 'disabled' : ''}>${label}</button>
      ${hint ? `<span class="slot-soon">${hint}</span>` : ''}
    </section>`;
}

const machineHead = (m, gap) => `<h2 class="section-title${gap ? ' section-gap' : ''} cap-machine-title is-m${m}">${MACHINES[m].icon} ${MACHINES[m].name}</h2>`;

// 👀 Vorschau unter dem Super-Super-Automaten: Karten laufen von rechts nach links durch.
// Bilder aus dem Automaten NUR verpixelt (ohne Titel/Seltenheit), aufgefüllt mit grauen ?-Karten.
// Ohne Passwort nur graue Karten. Doppelte Reihe + translateX(-50 %) = nahtlose Schleife;
// die Startverzögerung hängt an der Uhrzeit, damit das Band beim Neuzeichnen nicht zurückspringt.
const PREVIEW_MIN = 10;
const PREVIEW_SEC_PER_CARD = 3;
// feste, aber nicht der Liste entsprechende Reihenfolge
const mix = (id) => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
function previewStrip() {
  const pics = (session.items || []).filter((i) => i.m === 2).sort((a, b) => mix(a.id) - mix(b.id));
  const n = Math.max(PREVIEW_MIN, pics.length);
  const cards = Array.from({ length: n }, (_, i) => {
    const t = `--t:${i % 2 ? 2 : -2}deg`;
    return pics[i]
      ? `<span class="cap-pv-card is-img" style="${t}"><img data-capsule-px="${pics[i].id}" alt="" /></span>`
      : `<span class="cap-pv-card" style="${t}">?</span>`;
  }).join('');
  const secs = n * PREVIEW_SEC_PER_CARD;
  const delay = -((Date.now() / 1000) % secs).toFixed(2);
  return `
    <section class="cap-preview" aria-label="Vorschau auf den ${MACHINES[2].name}en">
      <small class="cap-preview-t">👀 Vorschau</small>
      <div class="cap-preview-win" aria-hidden="true">
        <div class="cap-preview-track" style="animation-duration:${secs}s; animation-delay:${delay}s">${cards}${cards}</div>
      </div>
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
    ${machineHead(1)}
    ${machine(state, 1, { label: '🔒 Gesperrt', disabled: true })}
    <form class="set-card capsule-lock" data-capsule-form>
      <h3>🔐 Passwort</h3>
      <div class="set-row">
        <input class="ob-input set-input" type="password" name="pass" autocomplete="off" placeholder="Passwort" required />
        <button class="set-btn" type="submit" ${session.loading ? 'disabled' : ''}>${session.loading ? '…' : 'Öffnen'}</button>
      </div>
      ${session.error ? `<p class="gate-err">${session.error}</p>` : ''}
      <p>Hier musst du für unsere Privatsphäre ein Passwort eingeben. Frag dazu Jesse, damit er es dir geben kann.</p>
    </form>
    ${machineHead(2, true)}
    ${machine(state, 2, { label: '🔒 Gesperrt', disabled: true })}
    ${previewStrip()}`;
}

// Lieblingsbilder (max. 3) – erscheinen im Profil, das die Freunde sehen
export const FAV_MAX = 3;
export const favsOf = (state) => (Array.isArray(state.favs) ? state.favs : []).filter((id) => state.capsules?.[id] > 0).slice(0, FAV_MAX);

// Kleines Kapselbild für fremde Profile (nur Kapseln, die es wirklich gibt)
export function capsuleThumb(id) {
  if (!session.items) return '<span class="cap-cell is-empty">⏳</span>';
  const item = session.items.find((i) => i.id === id);
  if (!item) return '';
  return `<span class="cap-cell is-${rarityOf(item)} prof-fav"><img data-capsule-img="${item.id}" alt=""${focusStyle(item)} />${machineTag(item)}<small>${R(item).icon} ${esc(item.title)}</small></span>`;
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
      <small class="cap-from">${machineTag(item)} aus dem ${machineOf(item).name}en</small>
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

// Kleines Bild einer Kapsel (z. B. bei Tauschangeboten) – ohne Klick. px: verpixelt (Bild, das man nicht hat)
export function capsuleMini(id, px = false) {
  const item = session.items?.find((i) => i.id === id);
  if (!item) return '<span class="cap-cell is-empty cap-mini">?</span>';
  const img = px ? `<img data-capsule-px="${item.id}" alt="" />` : `<img data-capsule-img="${item.id}" alt=""${focusStyle(item)} />`;
  return `<span class="cap-cell is-${rarityOf(item)} cap-mini${px ? ' is-px' : ''}">${img}${machineTag(item)}</span>`;
}

// Kapsel, die man (noch) nicht hat – nur verpixelt, mit Kennzeichnung (z. B. beim Tauschen)
export function capCellPx(i, action = 'noop') {
  return `<button class="cap-cell is-px is-${rarityOf(i)}" data-action="${action}" data-capsule="${i.id}"><img data-capsule-px="${i.id}" alt="" />${machineTag(i)}</button>`;
}

// tag: false → ohne S/SS-Kennzeichnung (in der Sammlung stehen die Automaten als Überschrift)
export function capCell(i, owned, action = 'capsule-show', { tag = true } = {}) {
  return owned[i.id]
    ? `<button class="cap-cell is-${rarityOf(i)}" data-action="${action}" data-capsule="${i.id}">
        <img data-capsule-img="${i.id}" alt=""${focusStyle(i)} />${tag ? machineTag(i) : ''}
        ${owned[i.id] > 1 ? `<span class="cap-count">×${owned[i.id]}</span>` : ''}
        ${favsOf(loadState()).includes(i.id) ? '<span class="cap-star">★</span>' : ''}
      </button>`
    : `<span class="cap-cell is-empty is-${rarityOf(i)}">${rarityOf(i) === 'haeufig' ? '?' : R(i).icon}</span>`;
}

function collection(state) {
  const owned = state.capsules || {};
  const items = (session.items || []).filter((i) => isOpen(i.m)); // geschlossener Automat bleibt geheim
  if (!items.length) return '';
  const have = items.filter((i) => owned[i.id]).length;
  if (!showCollection) {
    return `<button class="shop-collection" data-action="capsule-collection">
      <span>🗂️</span><span><strong>Deine Sammlung</strong><small>${have} / ${items.length} Kapseln · antippen zum Ansehen</small></span><span>›</span>
    </button>`;
  }
  // Pro Automat, darin nach Sets gruppiert und nach Seltenheit (Legendär zuerst)
  const order = Object.keys(RARITIES).reverse();
  const block = (m) => {
    const mine = items.filter((i) => i.m === m);
    if (!mine.length) return '';
    const groups = [...Object.keys(SETS), '']
      .map((setId) => {
        const list = mine
          .filter((i) => (SETS[i.set] ? i.set : '') === setId)
          .sort((a, b) => order.indexOf(rarityOf(a)) - order.indexOf(rarityOf(b)));
        if (!list.length) return '';
        const got = list.filter((i) => owned[i.id]).length;
        return `
          <h3 class="cap-set">${setId ? SETS[setId] : '✨ Sonstige'} <span class="tab-sub">${got} / ${list.length}${got === list.length ? ' ✅' : ''}</span></h3>
          <div class="cap-grid">${list.map((i) => capCell(i, owned, 'capsule-show', { tag: false })).join('')}</div>`;
      })
      .join('');
    const odds = Object.values(RARITIES)
      .map((r) => `${r.icon} ${r.label} ${Math.round((m === 2 ? r.chance2 : r.chance) * 100)} %`)
      .join(' · ');
    const got = mine.filter((i) => owned[i.id]).length;
    return `
      <h3 class="cap-machine is-m${m}">${machineTag({ m })} ${MACHINES[m].name} <span class="tab-sub">${got} / ${mine.length}</span></h3>
      ${groups}
      <p class="cap-odds">${odds}</p>`;
  };
  return `
    <h2 class="section-title section-gap">Deine Sammlung <span class="tab-sub">${have} / ${items.length}</span> <button class="cap-hide" data-action="capsule-collection">Zuklappen</button></h2>
    ${block(1)}
    ${block(2)}`;
}

export function capsulesView(state) {
  const pass = getPass();
  let body;
  if (!pass || (!session.items && session.error)) {
    body = lockedView(state);
  } else if (!session.items) {
    body = `${tokenCard(state)}${machineHead(1)}${machine(state, 1, { label: 'Lade …', disabled: true })}${machineHead(2, true)}${machine(state, 2, { label: 'Lade …', disabled: true })}${previewStrip()}<span data-capsule-boot></span>`;
  } else {
    const box = (m) => {
      const cost = MACHINES[m].cost;
      const closed = !isOpen(m) || !session.items.some((i) => i.m === m);
      const poor = state.tokens < cost;
      return machine(state, m, {
        label: busy === m ? '…' : closed ? (m === 2 ? '🔒 Kommt bald' : 'Leer') : `Kapsel ziehen · ${cost} 🪙`,
        disabled: closed || poor || Boolean(busy),
        hint: closed ? (m === 2 ? 'Jesse befüllt ihn gerade – hier unten siehst du schon mal, was durchläuft 👀' : 'Jesse befüllt den Automaten gerade 🫧') : poor ? `Noch ${cost - state.tokens} Tokens – sammel weiter!` : '',
      });
    };
    body = `
      ${flowActive() ? tradePanel(state) : revealCard()}
      ${tokenCard(state)}
      ${machineHead(1)}
      ${box(1)}
      ${machineHead(2, true)}
      ${box(2)}
      ${previewStrip()}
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
  for (const img of root.querySelectorAll('img[data-capsule-px]')) {
    const item = session.items?.find((i) => i.id === img.dataset.capsulePx);
    if (item) pixelUrl(item).then((url) => (img.src = url)).catch(() => {});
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

function drawItem(items, m = 1) {
  // Nur Stufen, die auch Bilder haben (Chancen werden darauf hochgerechnet)
  const chance = (t) => (m === 2 ? t.chance2 : t.chance);
  const tiers = Object.entries(RARITIES).filter(([k]) => items.some((i) => rarityOf(i) === k));
  let r = Math.random() * tiers.reduce((a, [, t]) => a + chance(t), 0);
  let tier = tiers[tiers.length - 1][0];
  for (const [k, t] of tiers) {
    r -= chance(t);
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
      const m = btn.dataset.machine === '2' ? 2 : 1;
      const cost = MACHINES[m].cost;
      const pool = (session.items || []).filter((i) => i.m === m);
      if (busy || !isOpen(m) || !pool.length || state.tokens < cost) return;
      const item = drawItem(pool, m);
      if (!state.capsules || typeof state.capsules !== 'object') state.capsules = {};
      const duplicate = Boolean(state.capsules[item.id]);
      state.tokens -= cost;
      if (duplicate) state.tokens += R(item).refund;
      state.capsules[item.id] = (state.capsules[item.id] || 0) + 1;
      saveState(state);
      // Bild schon mal entschlüsseln, während die Kapsel fällt
      imageUrl(item).catch(() => {});
      busy = m;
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
