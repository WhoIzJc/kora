// 🛍️ Shop-Erweiterungen: Kreis-Designs, Abzeichen, App-Icons – plus Kaufbestätigung mit großer Vorschau
// und Verschenken an Freunde (läuft über das verschlüsselte Postfach, kind: 'shopgift').
//
// Balancing (Tokens ≈ Punkte, ein guter Tag ≈ 100, Tageslimit 300):
//   Abzeichen 140–260 (Specials 640–890) · App-Icons 205–420 (Gold 950)
//   Kreis-Designs 240–430 (Specials 980–1.320) · Farbschemata/Hintergründe wie gehabt.
//   Alles hat leicht unterschiedliche Preise. Verschenken kostet den normalen Preis (ohne Koras Rabatt).
import { THEMES, ownsTheme, themeAction } from './themes.js';
import { BACKGROUNDS, bgStatus, bgAction } from './events.js';
import { priceOf, priceLabel, isDeal } from './deals.js';
import { CAPSULE_COST } from './capsules.js';
import { cache, refresh, sendGift, hasPass } from './cloud.js';
import { loadState, saveState } from './store.js';
import { esc } from './util.js';
import { categories } from './categories.js';

const BASE = import.meta.env.BASE_URL;

// ---------------------------------------------------------------- Kataloge
export const RINGS = [
  { id: 'classic', name: 'Klassisch', icon: '⭕', price: 0 },
  { id: 'thin', name: 'Fein & elegant', icon: '🪡', price: 240 },
  { id: 'pastel', name: 'Pastell', icon: '🍬', price: 265 },
  { id: 'neon', name: 'Neon-Glow', icon: '💡', price: 295 },
  { id: 'pulse', name: 'Herzschlag', icon: '💓', price: 375 },
  { id: 'rainbow', name: 'Regenbogen', icon: '🌈', price: 430 },
  { id: 'gold', name: 'Goldring', icon: '💍', price: 980, special: true },
  { id: 'galaxy', name: 'Sternenstaub', icon: '🌌', price: 1320, special: true },
];

// Farbpakete für die Kategorien (Reihenfolge: Sport, Struktur, Leben, Soziales, Wissen)
// Einfarbige Pakete: von hell nach dunkel. Dazu zwei verrückte und zwei ruhige.
export const PALETTES = [
  { id: 'standard', name: 'Kora-Klassik', icon: '🎨', price: 0, colors: ['#ff6b35', '#3d8bfd', '#2ec27e', '#e64980', '#9775fa'] },
  { id: 'pink', name: 'Pink-Verlauf', icon: '🩷', price: 285, colors: ['#ffb8d1', '#ff8ab3', '#f25c93', '#cc3a74', '#8f2153'] },
  { id: 'blau', name: 'Blau-Verlauf', icon: '💙', price: 290, colors: ['#a9dcff', '#6fbdff', '#3d8bfd', '#2459cc', '#173b8c'] },
  { id: 'gruen', name: 'Grün-Verlauf', icon: '💚', price: 280, colors: ['#bdf2c9', '#82dd9d', '#41bf70', '#249251', '#155e35'] },
  { id: 'lila', name: 'Lila-Verlauf', icon: '💜', price: 295, colors: ['#ddcdff', '#b99dff', '#9270f2', '#6a48cc', '#452a90'] },
  { id: 'sonne', name: 'Sonnen-Verlauf', icon: '🧡', price: 300, colors: ['#ffe48f', '#ffc24f', '#ff9a2e', '#ef6a1f', '#b4410f'] },
  { id: 'nebel', name: 'Nebelgrau', icon: '🌫️', price: 260, colors: ['#dde2e8', '#b6bfcb', '#8f9aaa', '#6c7787', '#4c5563'] },
  { id: 'sand', name: 'Sand & Stein', icon: '🪨', price: 270, colors: ['#ead9bd', '#cdb08c', '#a98c6e', '#8a735f', '#6b5c50'] },
  { id: 'rave', name: 'Neon-Rave', icon: '🪩', price: 455, colors: ['#39ff14', '#ff00e6', '#00f0ff', '#fff200', '#ff3d00'] },
  { id: 'arcade', name: 'Retro-Arcade', icon: '👾', price: 480, colors: ['#f72585', '#ffbe0b', '#4cc9f0', '#80ed99', '#9d4edd'] },
];

export const BADGES = [
  { id: 'none', name: 'Kein Abzeichen', icon: '➖', price: 0 },
  { id: 'turtle', name: 'Langsam & stetig', icon: '🐢', price: 140 },
  { id: 'strawberry', name: 'Erdbeer-Fan', icon: '🍓', price: 150 },
  { id: 'blossom', name: 'Kirschblüte', icon: '🌸', price: 155 },
  { id: 'star', name: 'Sternchen', icon: '⭐', price: 160 },
  { id: 'muscle', name: 'Kraftpaket', icon: '💪', price: 165 },
  { id: 'game', name: 'Gamer', icon: '🎮', price: 170 },
  { id: 'owl', name: 'Nachteule', icon: '🦉', price: 175 },
  { id: 'fire', name: 'On Fire', icon: '🔥', price: 185 },
  { id: 'rainbow', name: 'Regenbogen', icon: '🌈', price: 195 },
  { id: 'quokka', name: 'Quokka-Hüpfer', icon: '🦘', price: 210 },
  { id: 'rocket', name: 'Rakete', icon: '🚀', price: 260 },
  { id: 'crown', name: 'Krone', icon: '👑', price: 640, special: true },
  { id: 'diamond', name: 'Diamant', icon: '💎', price: 890, special: true },
];

export const ICONS = [
  { id: 'classic', name: 'Klassisch', price: 0 },
  { id: 'creme', name: 'Vanille', price: 205 },
  { id: 'mint', name: 'Minze', price: 215 },
  { id: 'rosa', name: 'Rosa', price: 220 },
  { id: 'lavendel', name: 'Lavendel', price: 225 },
  { id: 'ozean', name: 'Ozean', price: 230 },
  { id: 'sonne', name: 'Sonnenaufgang', price: 235 },
  { id: 'nacht', name: 'Sternennacht', price: 340 },
  { id: 'regenbogen', name: 'Regenbogen', price: 420 },
  { id: 'gold', name: 'Gold', price: 950, special: true },
].map((i) => ({ ...i, icon: '📱' }));

const CATALOG = { ring: RINGS, palette: PALETTES, badge: BADGES, icon: ICONS };
const STATE_KEY = { ring: 'ring', palette: 'palette', badge: 'badge', icon: 'appIcon' };

const owned = (state, kind) => (state.owned && Array.isArray(state.owned[kind]) ? state.owned[kind] : []);
const ownsCos = (state, kind, id) => (CATALOG[kind].find((x) => x.id === id)?.price === 0) || owned(state, kind).includes(id);
const activeCos = (state, kind) => {
  const id = state[STATE_KEY[kind]];
  return id && ownsCos(state, kind, id) ? id : CATALOG[kind][0].id;
};

// Kategorie-Farben aus dem Farbpaket setzen (wird bei jedem Zeichnen aufgerufen)
const ORIGINAL = categories.map((c) => c.color);
export function applyPalette(state) {
  const p = state ? PALETTES.find((x) => x.id === activeCos(state, 'palette')) : null;
  categories.forEach((c, i) => (c.color = p ? p.colors[i] : ORIGINAL[i]));
}

export const ringClass = (state) => `ring-${activeCos(state, 'ring')}`;
export function badgeOf(state) {
  const b = BADGES.find((x) => x.id === activeCos(state, 'badge'));
  return b && b.id !== 'none' ? b.icon : null;
}
// Abzeichen anderer nur zeigen, wenn es wirklich eins aus dem Katalog ist
export const validBadge = (emoji) => (BADGES.some((b) => b.id !== 'none' && b.icon === emoji) ? emoji : '');
export const iconSrc = (id) => `${BASE}icons/${id}.png`;

// ---------------------------------------------------------------- Vorschauen
const SAMPLE = [
  ['#e8590c', 0, 0.3],
  ['#2ec27e', 0.3, 0.22],
  ['#3d8bfd', 0.52, 0.2],
  ['#be4bdb', 0.72, 0.12],
];
export function ringPreview(id, big = false, colors = null) {
  const SIZE = 120, R = 50, STROKE = 13, C = 2 * Math.PI * R;
  const sample = colors ? colors.map((c, i) => [c, i * 0.18, 0.18]) : SAMPLE;
  const segs = sample.map(([c, from, len]) => `<circle class="ring-seg" cx="60" cy="60" r="${R}" stroke="${c}" stroke-width="${STROKE}" stroke-dasharray="${len * C} ${C}" stroke-dashoffset="${-from * C}" />`).join('');
  return `
    <div class="ring-wrap ring-mini ring-${id} ${big ? 'is-big' : ''}">
      <div class="ring">
        <svg viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true">
          <circle class="ring-track" cx="60" cy="60" r="${R}" stroke-width="${STROKE}" />
          <g transform="rotate(-90 60 60)">${segs}</g>
        </svg>
        <div class="ring-center"><span class="ring-value">86</span></div>
      </div>
    </div>`;
}

function palettePreview(state, p, big) {
  const chips = categories.map((c, i) => `<span class="pal-chip" style="--c:${p.colors[i]}">${big ? `${c.icon} ${esc(c.short)}` : ''}</span>`).join('');
  return big
    ? `<div class="pal-big">${ringPreview(activeCos(state, 'ring'), true, p.colors)}<div class="pal-list">${chips}</div></div>`
    : `<div class="pal-strip">${chips}</div>`;
}

function themePreview(t, big) {
  const v = t.vars;
  return `
    <div class="theme-preview ${big ? 'is-big' : ''}" style="--p-bg:${v.bg};--p-card:${v.card};--p-text:${v.text};--p-accent:${v.accent};--p-accent2:${v['accent-2']}">
      <span class="tp-bar"></span><span class="tp-card"><i></i><b></b></span><span class="tp-dot"></span>
      ${big ? `<span class="tp-card tp-card-2"><i></i><b></b></span><span class="tp-ring"></span>` : ''}
    </div>`;
}

function bgPreview(b, big) {
  if (!big) return `<div class="season-preview" style="background:${b.grad}, var(--deep)">${b.fx.slice(0, 3).map((e) => `<span>${e}</span>`).join('')}</div>`;
  const fx = Array.from({ length: 12 }, (_, i) => `<span style="left:${(i * 37) % 92 + 4}%;animation-delay:${(-i * 0.7).toFixed(1)}s">${b.fx[i % b.fx.length]}</span>`).join('');
  return `<div class="sheet-bg" style="background:${b.grad}, var(--bg)">${fx}</div>`;
}

// ---------------------------------------------------------------- Ein Ding beschreiben
export function itemOf(state, kind, id) {
  if (kind === 'theme') {
    const t = THEMES.find((x) => x.id === id);
    if (!t) return null;
    return { kind, id, name: t.name, icon: t.icon, what: 'Farbschema', base: t.price, price: priceOf(state, kind, id, t.price), owned: ownsTheme(state, id), open: true, gift: t.price > 0, preview: (big) => themePreview(t, big) };
  }
  if (kind === 'bg') {
    const b = BACKGROUNDS.find((x) => x.id === id);
    if (!b) return null;
    return { kind, id, name: b.name, icon: b.icon, what: 'Hintergrund', base: b.price, price: priceOf(state, kind, id, b.price), owned: (state.bgOwned || []).includes(id), open: bgStatus(b).open, gift: true, preview: (big) => bgPreview(b, big) };
  }
  if (kind === 'capsule') {
    return { kind, id: 'draw', name: 'Kapsel ziehen', icon: '🎰', what: 'Kapselautomat', base: CAPSULE_COST, price: CAPSULE_COST, owned: false, open: true, gift: false, preview: () => '<div class="sheet-capsule">🎰</div>' };
  }
  const list = CATALOG[kind];
  const x = list?.find((i) => i.id === id);
  if (!x) return null;
  const what = { ring: 'Kreis-Design', palette: 'Kategorie-Farben', badge: 'Abzeichen', icon: 'App-Icon' }[kind];
  const preview =
    kind === 'ring'
      ? (big) => ringPreview(id, big)
      : kind === 'palette'
        ? (big) => palettePreview(state, x, big)
      : kind === 'badge'
        ? (big) => `<div class="badge-preview ${big ? 'is-big' : ''}"><span>${x.icon}</span>${big ? `<small>${esc(state.name)} ${x.icon}</small>` : ''}</div>`
        : (big) => `<div class="icon-preview ${big ? 'is-big' : ''}"><img src="${iconSrc(id)}" alt="" /></div>`;
  return { kind, id, name: x.name, icon: x.icon, what, base: x.price, price: x.price, owned: ownsCos(state, kind, id), open: true, gift: x.price > 0, special: x.special, preview };
}

// ---------------------------------------------------------------- Shop-Abschnitte
function cosCard(state, kind, x) {
  const it = itemOf(state, kind, x.id);
  const active = activeCos(state, kind) === x.id;
  let btn;
  if (active) btn = `<span class="theme-state">✓ ${kind === 'icon' ? 'Gewählt' : 'Aktiv'}</span>`;
  else if (it.owned) btn = `<button class="set-btn" data-action="cos-use" data-kind="${kind}" data-id="${x.id}">Benutzen</button>`;
  else btn = `<button class="set-btn" data-action="shop-ask" data-kind="${kind}" data-id="${x.id}">${x.price} 🪙</button>`;
  return `
    <article class="theme-card cos-card${active ? ' is-active' : ''}${x.special ? ' is-special' : ''}">
      <button class="cos-look" data-action="shop-ask" data-kind="${kind}" data-id="${x.id}" aria-label="Vorschau">${it.preview(false)}</button>
      <strong>${kind === 'icon' ? '' : `${x.icon} `}${esc(x.name)}</strong>
      ${btn}
      ${it.owned && it.gift ? `<button class="cos-gift" data-action="shop-ask" data-kind="${kind}" data-id="${x.id}" data-gift="1">🎁 verschenken</button>` : ''}
    </article>`;
}

export function cosShop(state) {
  return `
    <h2 class="section-title section-gap">⭕ Kreis-Designs</h2>
    <p class="tab-sub shop-sub">So sieht dein Punkte-Kreis auf der Startseite aus.</p>
    <div class="theme-grid">${RINGS.map((x) => cosCard(state, 'ring', x)).join('')}</div>

    <h2 class="section-title section-gap">🌈 Kategorie-Farben</h2>
    <p class="tab-sub shop-sub">Neue Farben für Sport, Struktur, Leben, Soziales & Wissen – im Kreis, bei den Quests und überall sonst.</p>
    <div class="theme-grid">${PALETTES.map((x) => cosCard(state, 'palette', x)).join('')}</div>

    <h2 class="section-title section-gap">🏅 Abzeichen</h2>
    <p class="tab-sub shop-sub">Steht im Freunde-Tab neben deinem Namen – alle sehen es.</p>
    <div class="theme-grid badge-grid">${BADGES.map((x) => cosCard(state, 'badge', x)).join('')}</div>

    <h2 class="section-title section-gap">📱 App-Icons</h2>
    <p class="tab-sub shop-sub">Ein neues Gesicht für Kora auf deinem iPhone-Homescreen. Nach dem Kauf zeig ich dir, wie’s geht.</p>
    <div class="theme-grid icon-grid">${ICONS.map((x) => cosCard(state, 'icon', x)).join('')}</div>`;
}

// ---------------------------------------------------------------- Kaufen-Bestätigung
let sheet = null; // { kind, id, mode: 'buy' | 'gift' | 'giftTo' | 'icon', to }
let sending = false;
let sheetEl = null;

export const sheetOpen = () => !!sheet;

export function openSheet(kind, id, mode = 'buy') {
  sheet = { kind, id, mode };
  drawSheet();
}
export function closeSheet() {
  sheet = null;
  sheetEl?.classList.remove('is-open');
  document.body.classList.remove('dlg-open');
}

function membersBlock() {
  if (!hasPass()) return '<p class="sheet-note">Zum Verschenken erst im Tab 🏆 Freunde das Gruppen-Passwort eingeben.</p>';
  if (!cache.members) {
    if (!cache.loading && !cache.error) refresh().then(() => sheet && drawSheet());
    return `<p class="sheet-note">${cache.error ? 'Offline – gerade keine Verbindung 📶' : 'Moment, ich schau, wer da ist … 👀'}</p>`;
  }
  const others = cache.members.filter((m) => !m.me).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  if (!others.length) return '<p class="sheet-note">Außer dir ist noch niemand in der Gruppe 🥲</p>';
  return `<div class="sheet-people">${others
    .map((m) => `<button class="set-btn is-quiet" data-sheet="to" data-to="${esc(m.id)}" data-name="${esc(m.name)}">${esc(m.name.charAt(0).toUpperCase() + m.name.slice(1))}</button>`)
    .join('')}</div>`;
}

function drawSheet() {
  if (!sheet) return;
  const state = loadState();
  const it = itemOf(state, sheet.kind, sheet.id);
  if (!it) return closeSheet();
  if (!sheetEl) {
    sheetEl = document.createElement('div');
    sheetEl.className = 'shop-sheet';
    document.body.appendChild(sheetEl);
  }
  const giftPrice = it.base;
  let body;
  if (sheet.mode === 'icon') body = iconHowTo(state, it);
  else if (sheet.mode === 'gift') {
    body = `
      <p class="sheet-price">Verschenken für <strong>${giftPrice} 🪙</strong> · du hast ${state.tokens.toLocaleString('de-DE')} 🪙</p>
      ${state.tokens < giftPrice ? '<p class="sheet-note">Dafür reichen deine Tokens noch nicht 🥲</p>' : `<h4>An wen? 🎁</h4>${membersBlock()}`}
      <div class="sheet-btns"><button class="set-btn is-quiet" data-sheet="back">‹ Zurück</button></div>`;
  } else if (sheet.mode === 'giftTo') {
    body = `
      <p class="sheet-price">${it.icon} <strong>${esc(it.name)}</strong> an <strong>${esc(sheet.to.name)}</strong> verschenken?<br />Kostet ${giftPrice} 🪙 · danach hast du ${(state.tokens - giftPrice).toLocaleString('de-DE')} 🪙</p>
      <p class="sheet-note">Kora bringt’s vorbei und sagt, dass es von dir ist. Hat ${esc(sheet.to.name)} es schon, bekommt sie/er die Tokens.</p>
      <div class="sheet-btns">
        <button class="set-btn" data-sheet="send" ${sending ? 'disabled' : ''}>${sending ? '🦘 …' : '🎁 Ja, verschenken!'}</button>
        <button class="set-btn is-quiet" data-sheet="gift">‹ Andere Person</button>
      </div>`;
  } else {
    const after = state.tokens - it.price;
    const canBuy = !it.owned && it.open && after >= 0;
    body = `
      <p class="sheet-price">${it.owned ? 'Hast du schon ✓' : `${it.price < it.base ? `<s>${it.base}</s> ` : ''}<strong>${it.price} 🪙</strong>${it.price < it.base ? ' · Koras Rabatt 🤫' : ''}`}</p>
      ${it.owned ? '' : `<p class="sheet-sub">Du hast ${state.tokens.toLocaleString('de-DE')} 🪙 ${after >= 0 ? `· danach ${after.toLocaleString('de-DE')} 🪙` : `· dir fehlen noch ${(-after).toLocaleString('de-DE')} 🪙`}</p>`}
      ${!it.open && !it.owned ? '<p class="sheet-note">Gibt’s gerade nicht zu kaufen.</p>' : ''}
      <div class="sheet-btns">
        ${it.owned ? '' : `<button class="set-btn" data-sheet="buy" ${canBuy ? '' : 'disabled'}>${sheet.kind === 'capsule' ? '🎰 Ziehen!' : '🛍️ Kaufen'}</button>`}
        ${it.gift && it.open ? '<button class="set-btn is-quiet" data-sheet="gift">🎁 Verschenken</button>' : ''}
      </div>`;
  }
  sheetEl.innerHTML = `
    <div class="dlg-backdrop" data-sheet="close"></div>
    <div class="sheet-card" role="dialog" aria-modal="true" aria-label="${esc(it.name)}">
      <button class="dlg-x" data-sheet="close" aria-label="Schließen">×</button>
      ${sheet.kind === 'capsule' ? '' : `<div class="sheet-look">${it.preview(true)}</div>`}
      <small class="sheet-what">${it.what}${it.special ? ' · 💎 Special' : ''}</small>
      <h3>${sheet.kind === 'icon' ? '📱' : it.icon} ${esc(it.name)}</h3>
      ${body}
    </div>`;
  sheetEl.classList.add('is-open');
  document.body.classList.add('dlg-open');
}

function iconHowTo(state, it) {
  const link = `${location.origin}${BASE}?icon=${it.id}`;
  return `
    <p class="sheet-sub">iPhones lassen Apps ihr Icon nicht selbst ändern – Kora muss einmal neu auf den Homescreen. So geht’s:</p>
    <ol class="icon-steps">
      <li><strong>Sicherung machen</strong> – sonst ist dein Fortschritt weg!<br /><button class="set-btn is-quiet" data-action="backup-export">💾 Sicherung erstellen</button></li>
      <li>Diesen Link in <strong>Safari</strong> öffnen:<br /><button class="set-btn is-quiet" data-sheet="copy" data-link="${esc(link)}">📋 Link kopieren</button></li>
      <li>In Safari: <strong>Teilen</strong> ⬆️ → <strong>„Zum Home-Bildschirm“</strong></li>
      <li>Neue Kora öffnen → Profil → Einstellungen → <strong>Sicherung laden</strong>. Gruppen- und Kapsel-Passwort einmal neu eingeben.</li>
      <li>Erst wenn alles da ist: die alte Kora löschen.</li>
    </ol>
    <div class="sheet-btns"><button class="set-btn" data-sheet="close">Alles klar 👍</button></div>`;
}

// Klick im Bestätigungsfenster. ctx: { render, showToast, capsuleDraw, imitating }
export async function sheetClick(e, ctx) {
  const b = e.target.closest('[data-sheet]');
  if (!b || !sheet) return;
  const a = b.dataset.sheet;
  if (a === 'close') return closeSheet();
  if (a === 'back') {
    sheet.mode = 'buy';
    return drawSheet();
  }
  if (a === 'gift') {
    sheet.mode = 'gift';
    return drawSheet();
  }
  if (a === 'to') {
    sheet.mode = 'giftTo';
    sheet.to = { id: b.dataset.to, name: b.dataset.name.charAt(0).toUpperCase() + b.dataset.name.slice(1) };
    return drawSheet();
  }
  if (a === 'copy') {
    try {
      await navigator.clipboard.writeText(b.dataset.link);
      b.textContent = '✓ Kopiert!';
    } catch {
      prompt('Link kopieren:', b.dataset.link);
    }
    return;
  }
  if (ctx.imitating) return ctx.showToast('Beim Imitieren wird nichts gekauft 😉', { mood: 'wink' });
  if (a === 'buy') return buy(ctx);
  if (a === 'send') return sendShopGift(ctx);
}

function buy(ctx) {
  const { kind, id } = sheet;
  if (kind === 'capsule') {
    closeSheet();
    return ctx.capsuleDraw();
  }
  const s = loadState();
  let msg = null;
  if (kind === 'theme') msg = themeAction('theme-buy', id, s);
  else if (kind === 'bg') msg = bgAction('bg-buy', id, s);
  else {
    const it = itemOf(s, kind, id);
    if (!it || it.owned || s.tokens < it.price) return;
    s.tokens -= it.price;
    s.owned = { ...(s.owned || {}), [kind]: [...owned(s, kind), id] };
    s[STATE_KEY[kind]] = id;
    msg = kind === 'icon' ? `Gekauft! 📱 ${it.name}` : `Gekauft! ${it.icon} ${it.name} ist jetzt aktiv ✨`;
  }
  if (!msg) return;
  saveState(s);
  ctx.render();
  ctx.showToast(msg, { mood: 'starry' });
  if (kind === 'icon') {
    sheet.mode = 'icon';
    drawSheet();
  } else closeSheet();
}

async function sendShopGift(ctx) {
  if (sending || !sheet?.to) return;
  const { kind, id, to } = sheet;
  const s = loadState();
  const it = itemOf(s, kind, id);
  if (!it || s.tokens < it.base) return;
  // Erst bezahlen, bei Fehler zurück
  s.tokens -= it.base;
  saveState(s);
  sending = true;
  drawSheet();
  let ok = true;
  try {
    await sendGift(to.id, { kind: 'shopgift', item: { kind, id }, fromName: s.name.trim() });
  } catch {
    ok = false;
    const r = loadState();
    r.tokens += it.base;
    saveState(r);
  }
  sending = false;
  ctx.render();
  if (ok) {
    closeSheet();
    ctx.showToast(`<strong>🎁 Unterwegs!</strong> Kora bringt ${esc(to.name)} ${it.icon} ${esc(it.name)}`, { mood: 'love' });
  } else {
    drawSheet();
    ctx.showToast('Hat nicht geklappt – bist du online? Deine Tokens sind zurück.', { mood: 'sad' });
  }
}

// ---------------------------------------------------------------- Benutzen
export function cosUse(state, kind, id) {
  if (!CATALOG[kind] || !ownsCos(state, kind, id)) return null;
  state[STATE_KEY[kind]] = id;
  const x = CATALOG[kind].find((i) => i.id === id);
  if (kind === 'icon') return { msg: null, howTo: id !== 'classic' };
  return { msg: kind === 'badge' && id === 'none' ? 'Abzeichen abgelegt' : `${x.icon} ${x.name} ist jetzt aktiv!` };
}

// ---------------------------------------------------------------- Geschenk empfangen
export function receiveShopGift(g) {
  const k = g.item?.kind;
  const id = g.item?.id;
  const s = loadState();
  const it = itemOf(s, k, id);
  if (!it || !it.gift) return null;
  const from = String(cache.nameOf?.get(g.sender) || g.fromName || 'jemand').slice(0, 20);
  let text;
  if (it.owned) {
    s.tokens = (s.tokens || 0) + it.base;
    text = `🎁 Ich soll dir ${it.icon} ${it.name} bringen – aber das hast du ja schon! Hier sind stattdessen ${it.base} 🪙 für dich.`;
  } else {
    if (k === 'theme') s.themesOwned = [...new Set([...(s.themesOwned || []), id])];
    else if (k === 'bg') s.bgOwned = [...new Set([...(s.bgOwned || []), id])];
    else s.owned = { ...(s.owned || {}), [k]: [...new Set([...owned(s, k), id])] };
    text = `🎁 Geschenk für dich: ${it.icon} ${it.name} (${it.what})! Findest du im Shop unter „Benutzen“.`;
  }
  s.koraNotes = [...(s.koraNotes || []), { id: String(g.id), text, points: 0, cat: null, from, fromId: g.sender, at: Date.now() }];
  saveState(s);
  return from;
}

// ---------------------------------------------------------------- App-Icon setzen (für „Zum Home-Bildschirm“)
export function applyAppIcon(state) {
  const param = new URLSearchParams(location.search).get('icon');
  const id = ICONS.some((i) => i.id === param) ? param : activeCos(state || {}, 'icon');
  const link = document.querySelector('link[rel="apple-touch-icon"]');
  if (link) link.href = id === 'classic' ? `${BASE}apple-touch-icon.png` : iconSrc(id);
}
