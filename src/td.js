// 🎨 Test-Design „Klar“ – vorerst nur für Jesse sichtbar (im Profil umschaltbar: Hell → Dunkel → Aus).
// Neu von Grund auf: EIN System statt vieler Einzelstile. Alles Optische steckt in td.css unter `html.td`.
// Hier: ein-/ausschalten, eigene Farbpalette (hell oder dunkel), Marker in der Leiste,
// sanftes Einblenden beim Seitenwechsel und der Kopf der Startseite.
import './td.css';
import './hyrule.css';
import { categories } from './categories.js';
import { dayPoints, todayPoints, recentPoints } from './store.js';
import { levelInfo } from './level.js';
import { rankInfo, RANK_DAYS } from './rank.js';
import { avatarHtml } from './profiles.js';
import { isDevName, esc } from './util.js';
import { TABS } from './views.js';
import { p3On, p3Home, p3After, p3Cleanup } from './persona.js';
import { khOn, khHome, khAfter, khCleanup } from './kh.js';

const isJesse = (state) => String(state?.name || '').trim().toLowerCase() === 'jesse';
export const tdAllowed = (state) => isJesse(state) || isDevName(state?.name);
// tdMode: 'hell' (Standard) | 'dunkel' | 'aus'
// 🗡️ Zelda-Test-Design „Hyrule“: eigener An/Aus-Schalter, liegt über „Klar“ (aus → wieder wie vorher)
// 🌙 Persona-Test-Design „Reload“ (persona.js): genauso, nie gleichzeitig mit Hyrule
// 🗝️ Kingdom-Test-Design (kh.js): genauso, nie gleichzeitig mit den anderen beiden
export const hyOn = (state) => tdAllowed(state) && state?.hyrule === true;
const baseMode = (state) => (tdAllowed(state) ? state?.tdMode || (isJesse(state) ? 'hell' : 'aus') : 'aus');
export const tdMode = (state) => (hyOn(state) ? 'hyrule' : p3On(state) ? 'p3' : khOn(state) ? 'kh' : baseMode(state));
export const tdOn = (state) => tdMode(state) !== 'aus';
export const TD_NEXT = { hell: 'dunkel', dunkel: 'aus', aus: 'hell', hyrule: 'hell', p3: 'hell', kh: 'hell' };

// Warmes Papier & Tinte, ein einziger Akzent (Koras Orange)
const PALETTE = {
  hell: {
    bg: '#f3eee7', card: '#fffcf8', raise: '#f4efe8', deep: '#ece5db', track: '#e8e0d5',
    line: '#ebe3d8', 'line-strong': '#d8cdbe', text: '#231d19', muted: '#8a7e73',
    accent: '#e8683c', 'accent-2': '#c24e24', 'accent-bg': '#fde9df', 'accent-bg-2': '#f9d9c9', 'accent-line': '#f2c2aa',
  },
  dunkel: {
    bg: '#131211', card: '#1e1c1a', raise: '#282522', deep: '#191816', track: '#302d29',
    line: '#2c2926', 'line-strong': '#423d38', text: '#f6f2ed', muted: '#9d958c',
    accent: '#f2774a', 'accent-2': '#ffad8a', 'accent-bg': '#3b2419', 'accent-bg-2': '#4b2d1f', 'accent-line': '#6d3c27',
  },
  // 🗡️ Hyrule: dunkles Leder, Pergament-Schrift, Gold
  hyrule: {
    bg: '#17110b', card: '#3a2c1b', raise: '#46361f', deep: '#241a10', track: '#2a1f13',
    line: '#5a4527', 'line-strong': '#8a6c3a', text: '#f4e8c8', muted: '#b9a37a',
    accent: '#d9b257', 'accent-2': '#f1d58a', 'accent-bg': '#5a4424', 'accent-bg-2': '#6b522b', 'accent-line': '#a8853f',
  },
  // 🌙 Reload: tiefes Meerblau, Cyan, Weiß
  p3: {
    bg: '#0a1f8f', card: '#0c1c66', raise: '#13287f', deep: '#06103f', track: '#0a1650',
    line: '#1d3a9a', 'line-strong': '#3a64d8', text: '#f2fbff', muted: '#93c9ef',
    accent: '#53e3ff', 'accent-2': '#9ff4ff', 'accent-bg': '#123a8c', 'accent-bg-2': '#17499e', 'accent-line': '#2f8cff',
  },
  // 🗝️ Kingdom: Nachtblau, Silber, Gold
  kh: {
    bg: '#06123d', card: '#10287a', raise: '#16328c', deep: '#081640', track: '#0b0b10',
    line: '#2a4a9a', 'line-strong': '#6f95e0', text: '#f4f8ff', muted: '#a9c0e8',
    accent: '#8fd0ff', 'accent-2': '#cfe8ff', 'accent-bg': '#173a8c', 'accent-bg-2': '#1d47a0', 'accent-line': '#3ea0ff',
  },
};

export function applyTd(state, { imitating = false } = {}) {
  const root = document.documentElement;
  const mode = imitating ? 'aus' : tdMode(state);
  const on = mode !== 'aus';
  root.classList.toggle('td', on);
  root.classList.toggle('td-dark', mode === 'dunkel' || mode === 'hyrule' || mode === 'p3' || mode === 'kh');
  root.classList.toggle('td-hy', mode === 'hyrule');
  root.classList.toggle('td-p3', mode === 'p3');
  root.classList.toggle('td-kh', mode === 'kh');
  if (!on) return;
  const p = PALETTE[mode];
  for (const [k, v] of Object.entries(p)) root.style.setProperty(`--${k}`, v);
  root.classList.toggle('theme-light', mode === 'hell');
  root.style.colorScheme = mode === 'hell' ? 'light' : 'dark';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.bg);
}

// Nach jedem render(): Marker in der Leiste + Einblenden beim Seitenwechsel
let lastTab = null;
let lastRoute = null;
let enterT = null;
export function afterTdRender(route, state) {
  const p3 = document.documentElement.classList.contains('td-p3');
  if (p3) p3After(route, state);
  else p3Cleanup();
  if (document.documentElement.classList.contains('td-kh')) khAfter(route, state);
  else khCleanup();
  if (!document.documentElement.classList.contains('td')) {
    lastTab = null;
    lastRoute = route;
    return;
  }
  const bar = document.querySelector('.tabbar');
  const tabs = bar ? [...bar.querySelectorAll('.tab')] : [];
  const i = tabs.findIndex((t) => t.classList.contains('is-active'));
  if (bar && i >= 0) {
    bar.style.setProperty('--n', tabs.length);
    bar.style.setProperty('--i', i);
    bar.style.setProperty('--from', lastTab ?? i);
    lastTab = i;
  }
  tdGroup(document.getElementById('app'));
  if (route !== lastRoute && document.documentElement.classList.contains('td-hy')) hyArea(route);
  if (route !== lastRoute) {
    const app = document.getElementById('app');
    app.classList.remove('td-enter');
    void app.offsetWidth;
    app.classList.add('td-enter');
    clearTimeout(enterT);
    enterT = setTimeout(() => app.classList.remove('td-enter'), 900);
  }
  lastRoute = route;
}

// Bereiche zusammenfassen: Überschrift + Kachel-Raster (bzw. der Kapselautomat mit allem,
// was dazugehört) bekommen eine gemeinsame große Fläche – so sieht man, was wohin gehört.
const HEADS = 'h2.section-title';
const GRIDS = ':is(.theme-grid, .cap-grid, .shop-collection)';
const wrap = (els, cls) => {
  const box = document.createElement('div');
  box.className = `td-group ${cls}`;
  els[0].before(box);
  box.append(...els);
};
function tdGroup(root) {
  if (!root) return;
  for (const page of [root, ...root.querySelectorAll(':is(.tab-page, .cat-page)')]) {
    const kids = [...page.children];
    // Kapselautomaten: Automat + Schloss bzw. Vorschau-Laufband darunter
    for (const g of kids.filter((k) => k.matches('.gacha'))) {
      const els = [g];
      for (let n = g.nextElementSibling; n?.matches('.capsule-lock, .cap-preview'); n = n.nextElementSibling) els.push(n);
      wrap(els, 'td-machine');
    }
    for (const head of [...page.children].filter((k) => k.matches(HEADS))) {
      const els = [head];
      for (let n = head.nextElementSibling; n && !n.matches(HEADS) && !n.matches('.td-group'); n = n.nextElementSibling) els.push(n);
      let last = -1;
      els.forEach((e, i) => { if (e.matches(GRIDS)) last = i; });
      if (last > 0) wrap(els.slice(0, last + 1), 'td-tiles');
    }
  }
}

const MODE_LABEL = { hell: 'Hell', dunkel: 'Dunkel', aus: 'Aus' };
export function tdButton(state) {
  if (!tdAllowed(state)) return '';
  const m = tdMode(state);
  const hy = hyOn(state);
  const p3 = p3On(state);
  const kh = khOn(state);
  const td = hy || p3 || kh ? '' : `<button class="set-btn is-quiet garf-sim-btn${m !== 'aus' ? ' is-on' : ''}" data-action="td-toggle">🎨 Test-Design: ${MODE_LABEL[m]}</button>`;
  return `${td}<button class="set-btn is-quiet garf-sim-btn${hy ? ' is-on' : ''}" data-action="hy-toggle">🗡️ Zelda-Design: ${hy ? 'An' : 'Aus'}</button><button class="set-btn is-quiet garf-sim-btn${p3 ? ' is-on' : ''}" data-action="p3-toggle">🌙 Persona-Design: ${p3 ? 'An' : 'Aus'}</button><button class="set-btn is-quiet garf-sim-btn${kh ? ' is-on' : ''}" data-action="kh-toggle">🗝️ Kingdom-Design: ${kh ? 'An' : 'Aus'}</button>`;
}
export const hyToast = (state) => (hyOn(state) ? '🗡️ Zelda-Design „Hyrule“ – nur du siehst das' : '🗡️ Zelda-Design aus');
export const tdToast = (state) =>
  ({
    hell: '🎨 Test-Design „Klar“ – hell. Nur du siehst das',
    dunkel: '🎨 Test-Design „Klar“ – dunkel',
    aus: '🎨 Altes Design – zum Vergleichen',
  })[tdMode(state)];

// ---------- Startseite: Kopf + „Heute“-Karte + Kennzahlen ----------
const DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const fmt = (n) => Number(n || 0).toLocaleString('de-DE');

export function tdHome(state, ringHtml) {
  if (hyOn(state)) return hyHome(state);
  if (p3On(state)) return p3Home(state);
  if (khOn(state)) return khHome(state);
  const now = new Date();
  const today = dayPoints(state);
  const pts = todayPoints(state);
  const goal = state.dailyGoal || 100;
  const left = Math.max(0, goal - pts);
  const lv = levelInfo(state.totalPoints || 0);
  const rk = rankInfo(Object.values(recentPoints(state, RANK_DAYS)).reduce((a, b) => a + b, 0)).rank;
  const xpPct = lv.isMax ? 100 : Math.round((lv.xpIntoLevel / lv.xpNeeded) * 100);
  const cats = categories
    .map((c) => {
      const p = today[c.id] || 0;
      const share = Math.min(100, (p / (goal / categories.length)) * 100);
      return `<a class="td-cat${p ? ' has-pts' : ''}" href="#/${c.id}" style="--c:${c.color}" aria-label="${c.name}: ${p} Punkte">
        <span class="td-cat-ico">${c.icon}</span>
        <b>${p}</b>
        <span class="td-cat-bar"><i style="width:${share}%"></i></span>
      </a>`;
    })
    .join('');
  return `
    <header class="tab-head tab-head-row td-head">
      <div>
        <h1 class="page-title">Heute</h1>
        <span class="tab-sub">${DAYS[now.getDay()]}, ${now.getDate()}. ${MONTHS[now.getMonth()]}</span>
      </div>
      <a class="td-me" href="#/profil" aria-label="Profil">${avatarHtml(state, 44)}</a>
    </header>
    <section class="td-today">
      <div class="td-today-main">
        ${ringHtml}
        <div class="td-today-txt">
          ${
            left
              ? `<strong>Noch ${left} P</strong><span>bis zum Tagesziel von ${goal}</span>`
              : `<strong>Geschafft! 🎉</strong><span>Tagesziel von ${goal} erreicht</span>`
          }
        </div>
      </div>
      <div class="td-cats">${cats}</div>
    </section>
    <div class="td-stats">
      <a class="td-stat" href="#/profil">
        <small>Level</small><b>${lv.level}</b>
        <span class="td-stat-bar"><i style="width:${xpPct}%"></i></span>
      </a>
      <a class="td-stat" href="#/kapseln"><small>Tokens</small><b>🪙 ${fmt(state.tokens)}</b></a>
      <a class="td-stat" href="#/profil" style="--rc:${rk.color}"><small>Rang</small><b class="td-rank">${rk.id}</b></a>
    </div>`;
}

// Abschnitts-Überschrift im gleichen Stil wie überall
export const tdLabel = (text) => `<h2 class="section-title td-label">${text}</h2>`;

// ---------- 🗡️ Hyrule: Startseite wie ein Zelda-Menü ----------
// Herzen = Tagesziel (10 Herzen, in Vierteln gefüllt wie im Spiel) · grüner Balken = Level-Fortschritt
// Rubine = Tokens · ovales Porträt mit Namensbanner · Kategorien als Ausrüstungs-Slots
const HEART = 'M12 21.3 3.6 13.2A5.3 5.3 0 0 1 12 5.6a5.3 5.3 0 0 1 8.4 7.6Z';
function heart(fill) {
  const cut = Math.round((1 - fill) * 100);
  return `<svg class="hy-heart${fill === 1 ? ' is-full' : ''}" viewBox="0 0 24 24" aria-hidden="true">
    <path d="${HEART}" class="hy-heart-bg"/>${fill ? `<path d="${HEART}" class="hy-heart-fg" style="clip-path:inset(0 ${cut}% 0 0)"/>` : ''}
  </svg>`;
}
export const rupee = (cls = '') =>
  `<svg class="hy-rupee ${cls}" viewBox="0 0 16 24" aria-hidden="true"><path d="M8 0 16 6v12l-8 6-8-6V6Z" class="r1"/><path d="M8 4l4 3.5v9L8 20l-4-3.5v-9Z" class="r2"/><path d="M8 4v16l-4-3.5v-9Z" class="r3"/></svg>`;

function hyHud(state) {
  const goal = state.dailyGoal || 100;
  const pts = todayPoints(state);
  const quarters = Math.min(40, Math.floor((pts / goal) * 40));
  const hearts = Array.from({ length: 10 }, (_, i) => heart(Math.max(0, Math.min(4, quarters - i * 4)) / 4)).join('');
  const lv = levelInfo(state.totalPoints || 0);
  const xpPct = lv.isMax ? 100 : Math.round((lv.xpIntoLevel / lv.xpNeeded) * 100);
  return `
    <div class="hy-hud">
      <div class="hy-life">
        <div class="hy-hearts" role="img" aria-label="${pts} von ${goal} Punkten">${hearts}</div>
        <div class="hy-stamina" role="img" aria-label="Level ${lv.level}: ${xpPct} %"><i style="width:${xpPct}%"></i></div>
      </div>
      <a class="hy-wallet" href="#/kapseln" aria-label="${fmt(state.tokens)} Tokens">${rupee()}<b>${fmt(state.tokens)}</b></a>
    </div>`;
}

function hyHome(state) {
  const now = new Date();
  const today = dayPoints(state);
  const pts = todayPoints(state);
  const goal = state.dailyGoal || 100;
  const left = Math.max(0, goal - pts);
  const lv = levelInfo(state.totalPoints || 0);
  const rk = rankInfo(Object.values(recentPoints(state, RANK_DAYS)).reduce((a, b) => a + b, 0)).rank;
  const slots = categories
    .map((c) => {
      const p = today[c.id] || 0;
      return `<a class="hy-slot${p ? ' is-set' : ''}" href="#/${c.id}" style="--c:${c.color}" aria-label="${c.name}: ${p} Punkte">
        <span class="hy-slot-ico">${c.icon}</span>
        <b>x${p}</b>
      </a>`;
    })
    .join('');
  return `
    <header class="tab-head hy-head">
      <span class="hy-kicker">${DAYS[now.getDay()]}, ${now.getDate()}. ${MONTHS[now.getMonth()]}</span>
      <h1 class="page-title">Heute</h1>
    </header>
    <section class="hy-equip">
      <a class="hy-oval" href="#/profil" aria-label="Profil">${avatarHtml(state, 104)}</a>
      <div class="hy-name">
        <strong>${esc(state.name)}</strong>
        <span class="hy-flourish" aria-hidden="true"></span>
        <p>${left ? `Noch <b>${left} P</b> bis zum Tagesziel von ${goal}.` : `Tagesziel von ${goal} erreicht – alle Herzen voll! ❤️`}</p>
      </div>
      <div class="hy-slots">${slots}</div>
      <div class="hy-tags">
        <a href="#/profil"><small>Level</small><b>${lv.level}</b></a>
        <a href="#/profil" style="--rc:${rk.color}"><small>Rang</small><b class="td-rank">${rk.id}</b></a>
        <a href="#/kapseln"><small>Rubine</small><b>${fmt(state.tokens)}</b></a>
      </div>
    </section>`;
}

// ---------- 🗡️ Hyrule: Menüleiste oben auf jeder Seite ----------
// Herzen + Ausdauer links, Rubine rechts, darunter die Reiter-Leiste wie im Spielmenü:
// L ‹ vorige · AKTUELLE · nächste › R  (L/R blättern durch die Seiten)
export function hyTop(state, tab) {
  const i = Math.max(0, TABS.findIndex((t) => t.id === tab));
  const at = (k) => TABS[(i + k + TABS.length) % TABS.length];
  const prev = at(-1);
  const next = at(1);
  return `
    <div class="hy-top">
      ${hyHud(state)}
      <nav class="hy-menu" aria-label="Seiten blättern">
        <a class="hy-lr" href="${prev.href}" aria-label="Zurück zu ${prev.label}">L</a>
        <a class="hy-mt is-side" href="${prev.href}">${prev.label}</a>
        <span class="hy-mt is-cur">${at(0).label}</span>
        <a class="hy-mt is-side" href="${next.href}">${next.label}</a>
        <a class="hy-lr" href="${next.href}" aria-label="Weiter zu ${next.label}">R</a>
      </nav>
    </div>`;
}

// Ortsname groß einblenden – wie beim Betreten eines neuen Gebiets
const AREAS = {
  home: ['Koras Lichtung', 'Start'],
  quests: ['Die Quest-Tafel', 'Quests'],
  journal: ['Die Chronik', 'Journal'],
  kapseln: ['Kapsel-Basar', 'Shop'],
  freunde: ['Halle der Gefährten', 'Freunde'],
  profil: ['Das Heldenzimmer', 'Profil'],
  einstellungen: ['Die Werkstatt', 'Einstellungen'],
  statistik: ['Die Sternwarte', 'Statistik'],
};
let areaT = null;
function hyArea(route) {
  const cat = categories.find((c) => c.id === route);
  const a = AREAS[route || 'home'] || (cat ? [cat.name, 'Kategorie'] : null);
  if (!a) return;
  document.querySelector('.hy-area')?.remove();
  const el = document.createElement('div');
  el.className = 'hy-area';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<small>${esc(a[1])}</small><strong>${esc(a[0])}</strong><span class="hy-flourish"></span>`;
  document.body.append(el);
  clearTimeout(areaT);
  areaT = setTimeout(() => el.remove(), 2300);
}
