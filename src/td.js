// 🎨 Test-Design „Klar“ – vorerst nur für Jesse sichtbar (im Profil umschaltbar: Hell → Dunkel → Aus).
// Neu von Grund auf: EIN System statt vieler Einzelstile. Alles Optische steckt in td.css unter `html.td`.
// Hier: ein-/ausschalten, eigene Farbpalette (hell oder dunkel), Marker in der Leiste,
// sanftes Einblenden beim Seitenwechsel und der Kopf der Startseite.
import './td.css';
import { categories } from './categories.js';
import { dayPoints, todayPoints, recentPoints } from './store.js';
import { levelInfo } from './level.js';
import { rankInfo, RANK_DAYS } from './rank.js';
import { avatarHtml } from './profiles.js';
import { isDevName } from './util.js';

const isJesse = (state) => String(state?.name || '').trim().toLowerCase() === 'jesse';
export const tdAllowed = (state) => isJesse(state) || isDevName(state?.name);
// tdMode: 'hell' (Standard) | 'dunkel' | 'aus'
export const tdMode = (state) => (tdAllowed(state) ? state?.tdMode || (isJesse(state) ? 'hell' : 'aus') : 'aus');
export const tdOn = (state) => tdMode(state) !== 'aus';
export const TD_NEXT = { hell: 'dunkel', dunkel: 'aus', aus: 'hell' };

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
};

export function applyTd(state, { imitating = false } = {}) {
  const root = document.documentElement;
  const mode = imitating ? 'aus' : tdMode(state);
  const on = mode !== 'aus';
  root.classList.toggle('td', on);
  root.classList.toggle('td-dark', mode === 'dunkel');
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
export function afterTdRender(route) {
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
    // Kapselautomat: Automat + Schloss bzw. Hinweis darunter
    const g = kids.find((k) => k.matches('.gacha'));
    if (g) {
      const els = [g];
      for (let n = g.nextElementSibling; n?.matches('.capsule-lock'); n = n.nextElementSibling) els.push(n);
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
  return `<button class="set-btn is-quiet garf-sim-btn${m !== 'aus' ? ' is-on' : ''}" data-action="td-toggle">🎨 Test-Design: ${MODE_LABEL[m]}</button>`;
}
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
