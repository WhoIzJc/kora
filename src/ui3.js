// 🎨 Test-Design „Abendhimmel“ – vorerst nur für Jesse sichtbar (im Profil ein-/ausschaltbar).
// Alles Optische steckt in ui3.css unter `html.ui3`. Hier: ein-/ausschalten, eigene Farbpalette
// (nur beim Standard-Farbschema), gleitender Marker in der Leiste, sanftes Einblenden beim Seitenwechsel
// und die neue Startseite (homeUi3).
import './ui3.css';
import { categories } from './categories.js';
import { dayPoints, todayPoints, recentPoints } from './store.js';
import { levelInfo } from './level.js';
import { rankInfo, RANK_DAYS } from './rank.js';

const isJesse = (state) => String(state?.name || '').trim().toLowerCase() === 'jesse';
export const ui3Allowed = (state) => isJesse(state);
export const ui3On = (state) => ui3Allowed(state) && !state?.ui3Off;

// Abendhimmel: tiefes Violett, Koralle & Pfirsich
const DUSK = {
  bg: '#100e1d',
  card: '#1b182e',
  raise: '#24203c',
  deep: '#151227',
  track: '#2b2645',
  line: '#29243f',
  'line-strong': '#3c355c',
  text: '#f6f3ff',
  muted: '#a49fc4',
  accent: '#ff8a65',
  'accent-2': '#ffb38a',
  'accent-bg': '#34213a',
  'accent-bg-2': '#422844',
  'accent-line': '#6b3e4f',
};

export function applyUi3(state, { imitating = false } = {}) {
  const root = document.documentElement;
  const on = !imitating && ui3On(state);
  root.classList.toggle('ui3', on);
  if (!on) return;
  const theme = state.theme || 'nacht';
  if (theme === 'nacht') {
    for (const [k, v] of Object.entries(DUSK)) root.style.setProperty(`--${k}`, v);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', DUSK.bg);
  }
}

// Nach jedem render(): Marker in der Leiste + Einblenden beim Seitenwechsel
let lastTab = null;
let lastRoute = null;
let enterT = null;
export function afterUi3Render(route) {
  if (!document.documentElement.classList.contains('ui3')) {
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
  if (route !== lastRoute) {
    const app = document.getElementById('app');
    app.classList.remove('ui3-enter');
    void app.offsetWidth;
    app.classList.add('ui3-enter');
    clearTimeout(enterT);
    enterT = setTimeout(() => app.classList.remove('ui3-enter'), 1000);
  }
  lastRoute = route;
}

export function ui3Button(state) {
  if (!ui3Allowed(state)) return '';
  const on = ui3On(state);
  return `<button class="set-btn is-quiet garf-sim-btn${on ? ' is-on' : ''}" data-action="ui3-toggle">🎨 Test-Design${on ? ': AN' : ''}</button>`;
}

// ---------- Startseite: „Dein Tag“-Karte ----------
const DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const fmt = (n) => Number(n || 0).toLocaleString('de-DE');

// „Jesses Tag“, „Jonas’ Tag“ (die Begrüßung steht schon im Daily Offer)
const dayOf = (name) => (/[sßxz]$/i.test(name) ? `${name}’ Tag` : `${name}s Tag`);

export function ui3Hero(state, ringHtml) {
  const now = new Date();
  const today = dayPoints(state);
  const pts = todayPoints(state);
  const goal = state.dailyGoal || 100;
  const lv = levelInfo(state.totalPoints || 0);
  const rk = rankInfo(Object.values(recentPoints(state, RANK_DAYS)).reduce((a, b) => a + b, 0)).rank;
  const xpPct = lv.isMax ? 100 : Math.round((lv.xpIntoLevel / lv.xpNeeded) * 100);
  const max = Math.max(goal / 3, ...categories.map((c) => today[c.id] || 0));
  const cats = categories
    .map((c) => {
      const p = today[c.id] || 0;
      return `<a class="u3-cat" href="#/${c.id}" style="--c:${c.color}">
        <span class="u3-cat-ico">${c.icon}</span>
        <span class="u3-cat-bar"><i style="width:${Math.min(100, (p / max) * 100)}%"></i></span>
        <b>${p}</b>
      </a>`;
    })
    .join('');
  const left = Math.max(0, goal - pts);
  return `
    <section class="u3-hero">
      <div class="u3-hero-sky" aria-hidden="true"><i></i><i></i><i></i></div>
      <header class="u3-hero-top">
        <div>
          <span class="u3-date">${DAYS[now.getDay()]} · ${now.getDate()}. ${MONTHS[now.getMonth()]}</span>
          <h1 class="u3-hello">${dayOf(state.name.trim())}</h1>
        </div>
        <a class="u3-lvl" href="#/profil" aria-label="Level ${lv.level}">
          <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" class="u3-lvl-track"/><circle cx="22" cy="22" r="19" class="u3-lvl-fill" style="stroke-dasharray:${(xpPct / 100) * 119.4} 119.4"/></svg>
          <b>${lv.level}</b><small>Level</small>
        </a>
      </header>
      <div class="u3-hero-body">
        ${ringHtml}
        <div class="u3-cats">${cats}</div>
      </div>
      <footer class="u3-hero-foot">
        <span>${left ? `Noch <b>${left} P</b> bis zum Tagesziel` : '<b>Tagesziel geschafft!</b> 🎉'}</span>
        <span class="u3-chips">
          <a href="#/kapseln" class="u3-chip">🪙 ${fmt(state.tokens)}</a>
          <a href="#/profil" class="u3-chip" style="--rc:${rk.color}">Rang ${rk.id}</a>
        </span>
      </footer>
    </section>`;
}
