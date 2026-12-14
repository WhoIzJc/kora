// Saison & Events 🗓️
//   • Event-Koras: Kora zieht sich je nach Jahreszeit / Fest automatisch um
//     (Weihnachten: ganzes Board mit Gesichtern + Posen, sonst ein Outfit-Bild).
//   • Saison-Hintergründe: nur im jeweiligen Zeitraum im Shop kaufbar, danach für immer behalten.
//
// Balancing Hintergründe (Tokens ≈ Punkte, max. 300 Tokens/Tag): kurze Mini-Events 260–275, normal 315–355,
// große Feste 395–410 – in jedem Zeitraum gut schaffbar. Specials (immer da): 1.180–1.960.
import { esc } from './util.js';
import { priceOf, priceLabel, useDeal, isDeal } from './deals.js';

const BASE = import.meta.env.BASE_URL;
const DAY = 86400000;
const key = (d) => d.toLocaleDateString('sv');
const at = (y, m, d) => new Date(y, m - 1, d);
const fmt = (d) => d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });

// Ostersonntag (Gauß / anonymer gregorianischer Algorithmus)
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return at(y, month, day);
}
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// Zeitraum, der `today` enthält (oder als nächstes kommt) – auch über den Jahreswechsel
function span(def, today) {
  const y = today.getFullYear();
  for (const yy of [y - 1, y, y + 1]) {
    const [s, e] = def(yy);
    if (today >= s && today <= e) return { open: true, start: s, end: e };
  }
  for (const yy of [y, y + 1]) {
    const [s, e] = def(yy);
    if (s > today) return { open: false, start: s, end: e };
  }
  return { open: false };
}
const range = (m1, d1, m2, d2) => (y) => {
  const s = at(y, m1, d1);
  const e = at(m2 < m1 ? y + 1 : y, m2, d2);
  return [s, e];
};

const today0 = (now = new Date()) => at(now.getFullYear(), now.getMonth() + 1, now.getDate());

// ---------------------------------------------------------------- Event-Koras

const XMAS = range(12, 1, 12, 26);
const OUTFITS = [
  { id: 'halloween', label: '🎃 Halloween-Kostüm', when: range(10, 24, 11, 1) },
  { id: 'easter', label: '🐣 Oster-Outfit', when: (y) => [plus(easter(y), -10), plus(easter(y), 1)] },
  { id: 'spring', label: '🌸 Frühlings-Blumenkranz', when: range(3, 20, 6, 20) },
  { id: 'summer', label: '☀️ Sommer-Look', when: range(6, 21, 9, 22) },
  { id: 'autumn', label: '🍂 Herbst-Pulli', when: range(9, 23, 11, 30) },
  { id: 'cozy', label: '☕ Winter-Kuschel-Kora', when: range(12, 27, 3, 19) },
];

// Weihnachten: Gesichter + Posen aus dem Board (pro Tag & Stimmung fest ausgewählt)
const XMAS_MOODS = {
  neutral: ['neutral', 'reindeer', 'neutral'],
  cheer: ['cheer', 'gift', 'sled'],
  starry: ['starry', 'tree'],
  surprised: ['surprised', 'dizzy'],
  wink: ['wink'],
  love: ['love', 'hearteyes', 'cocoa'],
  calm: ['calm', 'cocoa'],
  grumpy: ['grumpy'],
  sad: ['sad'],
  question: ['question', 'idea'],
  stand: ['stand'],
  jump: ['sled', 'snowball'],
  sleepy: ['sleepy'],
};
const XMAS_FULL = ['stand', 'cocoa', 'snowball', 'tree', 'sled', 'gift'];
// Bei normalen Outfits ersetzt das Outfit diese (fröhlich-neutralen) Stimmungen
const OUTFIT_MOODS = ['stand', 'neutral', 'cheer', 'calm'];

const seedPick = (list, seed) => {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return list[Math.abs(h) % list.length];
};

export function currentOutfit(now = new Date()) {
  const t = today0(now);
  const x = span(XMAS, t);
  if (x.open) return { id: 'xmas', label: '🎄 Weihnachts-Kora', end: x.end };
  for (const o of OUTFITS.slice(0, 2)) {
    const w = span(o.when, t);
    if (w.open) return { id: o.id, label: o.label, end: w.end };
  }
  // Sonntags wird gefaulenzt 🛋️
  if (t.getDay() === 0) return { id: 'lazy', label: '🛋️ Faulenz-Sonntag', end: t };
  for (const o of OUTFITS.slice(2)) {
    const w = span(o.when, t);
    if (w.open) return { id: o.id, label: o.label, end: w.end };
  }
  return null;
}

// Liefert { src, full } für eine Stimmung – oder null (dann normales Bild)
export function eventKora(mood, now = new Date()) {
  if (mood === 'stoned') return null;
  const o = currentOutfit(now);
  if (!o) return null;
  if (o.id === 'xmas') {
    const list = XMAS_MOODS[mood];
    if (!list) return null;
    const name = seedPick(list, key(now) + mood);
    return { src: `${BASE}kora/xmas/${name}.webp`, full: XMAS_FULL.includes(name) };
  }
  if (!OUTFIT_MOODS.includes(mood)) return null;
  return { src: `${BASE}kora/event/${o.id}.webp`, full: true };
}

// ---------------------------------------------------------------- Hintergründe

export const BACKGROUNDS = [
  { id: 'xmas', name: 'Weihnachtszauber', icon: '🎄', price: 410, when: XMAS,
    grad: 'linear-gradient(180deg, rgba(160, 30, 40, 0.35), rgba(20, 90, 50, 0.28) 60%, transparent)', fx: ['❄️', '✨', '⭐', '🎁'] },
  { id: 'winter', name: 'Winterwunderland', icon: '❄️', price: 330, when: range(12, 1, 2, 28),
    grad: 'linear-gradient(180deg, rgba(120, 170, 230, 0.32), rgba(200, 225, 255, 0.12) 70%, transparent)', fx: ['❄️', '❄️', '·', '❅'] },
  { id: 'nye', name: 'Silvesternacht', icon: '🎆', price: 260, when: range(12, 27, 1, 3),
    grad: 'radial-gradient(ellipse at 50% 0%, rgba(140, 90, 255, 0.4), rgba(20, 10, 60, 0.25) 60%, transparent)', fx: ['🎆', '✨', '🎇', '🥂'] },
  { id: 'valentine', name: 'Valentins-Herzen', icon: '💕', price: 275, when: range(2, 1, 2, 14),
    grad: 'linear-gradient(180deg, rgba(255, 90, 140, 0.32), rgba(255, 160, 190, 0.12) 70%, transparent)', fx: ['💕', '💗', '💖', '🌹'] },
  { id: 'easter', name: 'Osterwiese', icon: '🐣', price: 345, when: (y) => [plus(easter(y), -14), plus(easter(y), 1)],
    grad: 'linear-gradient(180deg, rgba(255, 220, 120, 0.3), rgba(140, 210, 130, 0.22) 70%, transparent)', fx: ['🥚', '🐣', '🌷', '🐰'] },
  { id: 'spring', name: 'Frühlingsblüten', icon: '🌸', price: 320, when: range(3, 20, 5, 31),
    grad: 'linear-gradient(180deg, rgba(255, 170, 200, 0.32), rgba(180, 230, 170, 0.14) 70%, transparent)', fx: ['🌸', '🌼', '🌸', '🦋'] },
  { id: 'summer', name: 'Sommer auf Rottnest', icon: '🏝️', price: 355, when: range(6, 21, 8, 31),
    grad: 'linear-gradient(180deg, rgba(80, 200, 255, 0.32), rgba(255, 220, 140, 0.2) 75%, transparent)', fx: ['☀️', '🌴', '🐚', '🫧'] },
  { id: 'autumn', name: 'Herbstlaub', icon: '🍂', price: 315, when: range(9, 22, 11, 20),
    grad: 'linear-gradient(180deg, rgba(230, 120, 40, 0.32), rgba(150, 70, 20, 0.16) 70%, transparent)', fx: ['🍂', '🍁', '🍂', '🌰'] },
  { id: 'halloween', name: 'Halloween-Nacht', icon: '🎃', price: 395, when: range(10, 15, 11, 1),
    grad: 'radial-gradient(ellipse at 50% 0%, rgba(255, 120, 20, 0.35), rgba(80, 20, 110, 0.3) 55%, transparent)', fx: ['🦇', '🎃', '👻', '🕸️'] },
  // ---------- Specials: immer kaufbar, richtig teuer ----------
  { id: 'aurora', name: 'Polarlicht', icon: '🌌', price: 1180, special: true,
    grad: 'linear-gradient(170deg, rgba(40, 220, 160, 0.32), rgba(90, 80, 255, 0.3) 45%, rgba(200, 60, 220, 0.18) 75%, transparent)', fx: ['✦', '✧', '·', '✨'] },
  { id: 'galaxy', name: 'Sternenmeer', icon: '🪐', price: 1490, special: true,
    grad: 'radial-gradient(ellipse at 30% 10%, rgba(120, 90, 255, 0.4), transparent 55%), radial-gradient(ellipse at 80% 60%, rgba(255, 80, 180, 0.25), transparent 50%)', fx: ['⭐', '🪐', '✨', '🌠'] },
  { id: 'goldrain', name: 'Goldregen', icon: '💰', price: 1960, special: true,
    grad: 'linear-gradient(180deg, rgba(255, 200, 60, 0.35), rgba(180, 120, 20, 0.2) 60%, transparent)', fx: ['🪙', '✨', '💛', '🪙'] },
];
const bgById = (id) => BACKGROUNDS.find((b) => b.id === id);

export function bgStatus(bg, now = new Date()) {
  if (bg.special) return { open: true, daysLeft: null, opensIn: null };
  const t = today0(now);
  const w = span(bg.when, t);
  const daysLeft = w.open ? Math.round((w.end - t) / DAY) : null;
  const opensIn = !w.open && w.start ? Math.round((w.start - t) / DAY) : null;
  return { ...w, daysLeft, opensIn };
}

let layerFor = null;
export function applyBackground(state) {
  const id = state && bgById(state.bg) && (state.bgOwned || []).includes(state.bg) ? state.bg : null;
  let layer = document.getElementById('bg-layer');
  if (!id) {
    layer?.remove();
    layerFor = null;
    return;
  }
  if (layer && layerFor === id) return;
  const bg = bgById(id);
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'bg-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.prepend(layer);
  }
  layerFor = id;
  layer.className = `bg-layer bg-${id}`;
  layer.style.background = bg.grad;
  // Fallende Deko – zufällig verteilt, langsam, im Hintergrund
  layer.innerHTML = Array.from({ length: 16 }, (_, i) => {
    const e = bg.fx[i % bg.fx.length];
    const x = Math.round(Math.random() * 100);
    const dur = (14 + Math.random() * 16).toFixed(1);
    const delay = (-Math.random() * 30).toFixed(1);
    const size = Math.round(14 + Math.random() * 14);
    return `<span style="left:${x}%;--dur:${dur}s;--delay:${delay}s;font-size:${size}px">${e}</span>`;
  }).join('');
}

const daysText = (n) => (n === 0 ? 'letzter Tag!' : n === 1 ? 'noch 1 Tag' : `noch ${n} Tage`);

export function seasonShop(state) {
  const owned = state.bgOwned || [];
  const outfit = currentOutfit();
  const preview = outfit ? eventKora('stand') || eventKora('cheer') : null;
  const list = BACKGROUNDS.filter((b) => !b.special).map((b) => ({ b, s: bgStatus(b) }));
  const open = list.filter((x) => x.s.open).sort((a, b) => a.s.daysLeft - b.s.daysLeft);
  const ownedClosed = list.filter((x) => !x.s.open && owned.includes(x.b.id));
  const soon = list
    .filter((x) => !x.s.open && !owned.includes(x.b.id) && x.s.opensIn != null)
    .sort((a, b) => a.s.opensIn - b.s.opensIn)
    .slice(0, 2);

  const card = ({ b, s }, mode) => {
    const active = state.bg === b.id;
    const has = owned.includes(b.id);
    let action;
    if (mode === 'soon') action = `<span class="season-soon">ab ${fmt(s.start)}</span>`;
    else if (active) action = '<button class="set-btn is-quiet" data-action="bg-off">✓ Aktiv · ausschalten</button>';
    else if (has) action = `<button class="set-btn" data-action="bg-use" data-bg="${b.id}">Benutzen</button>`;
    else action = `<button class="set-btn" data-action="shop-ask" data-kind="bg" data-id="${b.id}">${priceLabel(state, 'bg', b.id, b.price)}</button>`;
    return `
      <article class="season-card ${mode === 'soon' ? 'is-soon' : ''} ${active ? 'is-active' : ''}${b.special ? ' is-special' : ''}${mode !== 'soon' && !has && isDeal(state, 'bg', b.id) ? ' is-deal' : ''}">
        ${mode === 'soon' ? '' : `<button class="cos-look" data-action="shop-ask" data-kind="bg" data-id="${b.id}" aria-label="Vorschau">`}<div class="season-preview" style="background:${b.grad}, var(--deep)">${b.fx.slice(0, 3).map((e) => `<span>${e}</span>`).join('')}</div>${mode === 'soon' ? '' : '</button>'}
        <strong>${b.icon} ${esc(b.name)}</strong>
        ${mode === 'open' && !has ? `<span class="season-timer">⏳ ${daysText(s.daysLeft)}</span>` : ''}
        ${action}
        ${has ? `<button class="cos-gift" data-action="shop-ask" data-kind="bg" data-id="${b.id}" data-gift="1">🎁 verschenken</button>` : ''}
      </article>`;
  };

  return `
    <h2 class="section-title section-gap">🗓️ Saison-Shop</h2>
    ${
      outfit && preview
        ? `<div class="season-outfit">
            <img src="${preview.src}" alt="" />
            <div><strong>Kora trägt gerade: ${esc(outfit.label)}</strong>
            <small>${outfit.id === 'lazy' ? 'Nur heute – Sonntag ist Chill-Tag 🛋️' : `Zieht sich automatisch wieder um – ${daysText(Math.round((outfit.end - today0()) / DAY))}`}</small></div>
          </div>`
        : ''
    }
    <p class="tab-sub shop-sub">Hintergründe gibt’s nur zur passenden Zeit – wer zuschlägt, behält sie für immer.</p>
    <div class="theme-grid">
      ${open.map((x) => card(x, 'open')).join('')}
      ${ownedClosed.map((x) => card(x, 'owned')).join('')}
      ${soon.map((x) => card(x, 'soon')).join('')}
    </div>
    <h2 class="section-title section-gap">💎 Specials</h2>
    <p class="tab-sub shop-sub">Die richtig edlen Sachen – für alle, die lange gespart haben.</p>
    <div class="theme-grid">
      ${BACKGROUNDS.filter((b) => b.special).map((b) => card({ b, s: bgStatus(b) }, owned.includes(b.id) ? 'owned' : 'special')).join('')}
    </div>`;
}

export function bgAction(action, id, state) {
  const b = bgById(id);
  if (action === 'bg-off') {
    state.bg = null;
    return 'Hintergrund ausgeschaltet';
  }
  if (!b) return null;
  const owned = state.bgOwned || [];
  if (action === 'bg-use' && owned.includes(b.id)) {
    state.bg = b.id;
    return `${b.icon} ${b.name} ist jetzt dein Hintergrund!`;
  }
  if (action === 'bg-buy' && !owned.includes(b.id)) {
    const price = priceOf(state, 'bg', b.id, b.price);
    if (!bgStatus(b).open || state.tokens < price) return null;
    state.tokens -= price;
    useDeal(state, 'bg', b.id);
    state.bgOwned = [...owned, b.id];
    state.bg = b.id;
    return `Gekauft! ${b.icon} ${b.name} gehört jetzt für immer dir ✨`;
  }
  return null;
}

// ---------------------------------------------------------------- Weihnachtsgeschenk 🎁
// 24.–26. Dezember: einmal pro Jahr 500 Tokens (nur zum Ausgeben – zählt nicht für Level/Punkte).
export const XMAS_GIFT = 500;
const CARD = `${BASE}events/weihnachten.webp`;

export function xmasGiftReady(state, now = new Date()) {
  return now.getMonth() === 11 && now.getDate() >= 24 && now.getDate() <= 26 && state.xmasGift !== now.getFullYear();
}

export function xmasGiftCard(state) {
  if (!xmasGiftReady(state)) return '';
  return `
    <button class="xmas-gift-card" data-action="xmas-gift">
      <span class="xmas-gift-box">🎁</span>
      <span><strong>Unterm Baum liegt was für dich!</strong><small>Ein Geschenk von Kora – antippen zum Auspacken</small></span>
    </button>`;
}

// Großes Auspacken über der App; onClaim(state) speichert
export function openXmasGift(onClaim) {
  if (document.querySelector('.xmas-gift')) return;
  const el = document.createElement('div');
  el.className = 'xmas-gift';
  el.innerHTML = `
    <div class="xmas-gift-inner">
      <div class="xmas-gift-pic">
        <img src="${CARD}" alt="Fröhliche Weihnachten" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'xmas-gift-fallback',innerHTML:'<img src=&quot;${BASE}kora/xmas/gift.webp&quot; alt=&quot;&quot;><span>Fröhliche Weihnachten!</span>'}))" />
      </div>
      <h2>Frohe Weihnachten! 🎄</h2>
      <p>Danke, dass du dieses Jahr mit mir Quests gemacht hast 💛 Hier ist mein Geschenk für dich:</p>
      <button class="set-btn xmas-gift-claim" data-x="claim">🎁 ${XMAS_GIFT} Tokens auspacken</button>
      <small>Zum Ausgeben im Shop – Level und Punkte bleiben, wie sie sind.</small>
    </div>`;
  document.body.appendChild(el);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-x]');
    if (!b) return;
    if (b.dataset.x === 'claim') {
      onClaim();
      el.querySelector('.xmas-gift-claim').outerHTML = `<p class="xmas-gift-done">+${XMAS_GIFT} 🪙 ✨</p><button class="set-btn is-quiet" data-x="close">Danke, Kora! 💛</button>`;
      return;
    }
    el.remove();
  });
}
