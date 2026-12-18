// 🌙 Test-Design „Reload“ – im Stil von Persona 3 Reload (nur Jesse, im Profil an/aus).
// Liegt wie „Hyrule“ über „Klar“ (html.td.td-dark.td-p3), baut aber deutlich mehr um:
// · Meer:      blauer Unterwasser-Hintergrund mit Lichtflecken, Strahlen und Luftblasen,
//              dazu ein riesiges, blasses Wort der aktuellen Seite (wie „MAIN“/„COMMU“ im Spiel)
// · Oben:      Guthaben-Kärtchen links, Datum rechts (Tag/Monat, Wochentag im Dreieck,
//              Tageszeit, echte Mondphase + Tage bis Vollmond)
// · Unten:     statt der Leiste eine Hinweiszeile („Guide“) + MENÜ-Knopf
// · Menü:      Pausenmenü wie im Spiel – schräge, gestaffelte Punkte, Auswahl rot mit Lichtschnitt,
//              dein Foto (freigestellt) groß im Hintergrund, rechts dein Lebens-/Level-Balken und Kora als Navi
// · Start:     Status-Band mit riesiger Zahl (Punkte heute), HP = Tagesziel, SP = Level,
//              Kategorien als Liste mit römischen Ziffern und „Rang“ (wie die Social Links)
// · Tageswechsel: einmal pro Tag die Kalender-Animation mit den Mondphasen
// · Dunkle Stunde: zwischen 0 und 1 Uhr wird alles grün 🟢
import './persona.css';
import { activeCategories } from './categories.js';
import { dayPoints, todayPoints, entriesToday, recentPoints } from './store.js';
import { allTasks, taskActive } from './tasks.js';
import { levelInfo } from './level.js';
import { rankInfo, RANK_DAYS } from './rank.js';
import { koraImg } from './kora.js';
import { esc } from './util.js';
import { tdAllowed } from './td.js';
// Jesses Fotos fürs Design (freigestellt) – nur hier, das normale Profilbild bleibt unverändert
import artLean from './p3/jesse-lean.webp';
import artPose from './p3/jesse-pose.webp';
import artFace from './p3/jesse-face.webp';

export const p3On = (state) => tdAllowed(state) && state?.p3 === true && state?.hyrule !== true;
export const p3Toast = (state) => (p3On(state) ? '🌙 Persona-Design „Reload“ – nur du siehst das' : '🌙 Persona-Design aus');

const fmt = (n) => Number(n || 0).toLocaleString('de-DE');
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

// ---------- Mond ----------
const SYN = 29.530588853; // Tage von Neumond zu Neumond
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // bekannter Neumond
const noon = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
// 0 = Neumond · 0,5 = Vollmond
export const moonPhase = (d) => ((((noon(d) - NEW_MOON) / 86400000 / SYN) % 1) + 1) % 1;
const lit = (p) => (1 - Math.cos(2 * Math.PI * p)) / 2;
const daysToFull = (d) => Math.round((((0.5 - moonPhase(d)) % 1) + 1) % 1 * SYN) % Math.round(SYN);

export function moonSvg(p, cls = '') {
  const l = lit(p);
  const full = l > 0.97;
  let shape = '';
  if (full) shape = '<circle cx="12" cy="12" r="10" class="m-lit"/>';
  else if (l > 0.03) {
    const k = Math.cos(2 * Math.PI * p); // 1 = neu … −1 = voll
    const rx = (Math.abs(k) * 10).toFixed(2);
    const wax = p < 0.5;
    const outer = `M12 2A10 10 0 0 ${wax ? 1 : 0} 12 22`;
    const sweep = wax ? (k > 0 ? 0 : 1) : k > 0 ? 1 : 0;
    shape = `<path d="${outer}A${rx} 10 0 0 ${sweep} 12 2Z" class="m-lit"/>`;
  }
  return `<svg class="p3-moon ${full ? 'is-full' : ''} ${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" class="m-dark"/>${shape}</svg>`;
}

// ---------- Tageszeit (wie „After School“, „Evening“ …) ----------
function timeOfDay(h) {
  if (h === 0) return 'Dunkle Stunde';
  if (h < 5) return 'Spät nachts';
  if (h < 8) return 'Früh morgens';
  if (h < 11) return 'Vormittag';
  if (h < 13) return 'Mittag';
  if (h < 15) return 'Nachmittag';
  if (h < 18) return 'Nach der Schule';
  if (h < 22) return 'Abend';
  return 'Spät nachts';
}
const HOLIDAYS = ['1-1', '24-12', '25-12', '26-12', '31-12', '1-5', '3-10'];
const isHoliday = (d) => d.getDay() === 0 || d.getDay() === 6 || HOLIDAYS.includes(`${d.getDate()}-${d.getMonth() + 1}`);

// ---------- Was wo steht ----------
const PAGES = {
  home: { word: 'HEUTE', guide: 'Was steht heute an?' },
  quests: { word: 'QUEST', guide: 'Welche Quest nimmst du?' },
  journal: { word: 'TAGEBUCH', guide: 'Was willst du festhalten?' },
  kapseln: { word: 'SHOP', guide: 'Was willst du dir holen?' },
  freunde: { word: 'BANDE', guide: 'Wen willst du ansehen?' },
  profil: { word: 'STATUS', guide: 'Wie stark bist du schon?' },
  einstellungen: { word: 'SYSTEM', guide: 'Was willst du ändern?' },
  statistik: { word: 'ARCHIV', guide: 'Was willst du nachschlagen?' },
};
const pageOf = (route) => PAGES[route || 'home'] || (activeCategories().some((c) => c.id === route) ? { word: 'SKILL', guide: 'Welche Quest erledigst du?' } : { word: 'MENÜ', guide: 'Was willst du tun?' });

const MENU = [
  { route: 'home', href: '#/', label: 'Start', guide: 'Zurück zu heute' },
  { route: 'quests', href: '#/quests', label: 'Quests', guide: 'Quests erledigen' },
  { route: 'journal', href: '#/journal', label: 'Journal', guide: 'Tagebuch & Foto' },
  { route: 'kapseln', href: '#/kapseln', label: 'Shop', guide: 'Kapseln & Outfits' },
  { route: 'freunde', href: '#/freunde', label: 'Freunde', guide: 'Scoreboard & Leute' },
  { route: 'profil', href: '#/profil', label: 'Profil', guide: 'Level & Erfolge' },
  { route: 'statistik', href: '#/statistik', label: 'Statistik', guide: 'Zahlen & Rekorde' },
  { route: 'einstellungen', href: '#/einstellungen', label: 'System', guide: 'Einstellungen' },
];
// Versatz der Menüpunkte – unregelmäßig wie im Spiel
const MENU_X = [10, 0, 16, 4, 22, 2, 14, 26];

// ---------- Oben auf jeder Seite: Guthaben + Datum ----------
export function p3Top(state) {
  const now = new Date();
  const h = now.getHours();
  const dtf = daysToFull(now);
  return `
    <div class="p3-top">
      <a class="p3-wallet" href="#/kapseln" aria-label="${fmt(state.tokens)} Tokens">
        <b>🪙 ${fmt(state.tokens)}</b><small>aktuelles Guthaben</small>
      </a>
      <div class="p3-date${h === 0 ? ' is-dh' : ''}" role="img" aria-label="${WD[now.getDay()]}, ${now.getDate()}.${now.getMonth() + 1}., ${timeOfDay(h)}">
        <span class="p3-date-bg" aria-hidden="true">${isHoliday(now) ? 'FREI' : 'WOCHENTAG'}</span>
        <span class="p3-date-row">
          <b class="p3-date-md">${now.getDate()}/${now.getMonth() + 1}</b>
          <span class="p3-date-wd">${WD[now.getDay()]}</span>
        </span>
        <span class="p3-date-time">${timeOfDay(h)}</span>
        <span class="p3-date-moon">${moonSvg(moonPhase(now))}<span><small>Vollmond</small>${dtf ? `in ${dtf}` : 'heute'}</span></span>
      </div>
    </div>`;
}

// ---------- Unten: Hinweis + MENÜ ----------
export function p3Dock(route) {
  return `
    <div class="p3-dock">
      <div class="p3-guide"><span>${esc(pageOf(route).guide)}</span><small>Guide</small></div>
      <button class="p3-menu-btn" type="button" data-p3="menu" aria-label="Menü öffnen"><span class="p3-key" aria-hidden="true">△</span>Menü</button>
    </div>`;
}

// ---------- Startseite ----------
export function p3Home(state) {
  const goal = state.dailyGoal || 100;
  const pts = todayPoints(state);
  const left = Math.max(0, goal - pts);
  const lv = levelInfo(state.totalPoints || 0);
  const xpPct = lv.isMax ? 100 : Math.round((lv.xpIntoLevel / lv.xpNeeded) * 100);
  const hpPct = Math.min(100, Math.round((pts / goal) * 100));
  const rk = rankInfo(Object.values(recentPoints(state, RANK_DAYS)).reduce((a, b) => a + b, 0)).rank;
  const today = dayPoints(state);
  const done = entriesToday(state);
  const share = goal / activeCategories(state).length;
  const links = activeCategories(state)
    .map((c, i) => {
      const list = allTasks().filter((t) => t.cat === c.id && taskActive(state, t));
      const touched = list.filter((t) => done.some((e) => e.task === t.id)).length;
      const p = today[c.id] || 0;
      const max = p >= share;
      return `
        <a class="p3-link${p ? ' has-pts' : ''}" href="#/${c.id}" style="--k:${i}" aria-label="${esc(c.name)}: ${p} Punkte">
          <span class="p3-arc">${ROMAN[i] || i + 1}</span>
          <span class="p3-link-name"><b>${c.icon} ${esc(c.short || c.name)}</b><small>${touched} von ${list.length} Quests heute</small></span>
          <span class="p3-rank${max ? ' is-max' : ''}"><small>${max ? '' : 'Punkte'}</small><b>${max ? 'MAX' : p}</b></span>
        </a>`;
    })
    .join('');
  return `
    <section class="p3-status" aria-label="Heute: ${pts} von ${goal} Punkten">
      <span class="p3-st-num" data-len="${String(pts).length}" aria-hidden="true">${pts}</span>
      <a class="p3-st-face" href="#/profil" aria-label="Profil"><img src="${artLean}" alt="" /></a>
      <div class="p3-st-band">
        <div class="p3-st-name">
          <strong>${esc(state.name)}</strong>
          <span class="p3-lv"><small>Lv</small>${lv.level}</span>
        </div>
        <div class="p3-st-bars">
          <span class="p3-stat"><small>HP</small><span class="p3-bar is-hp"><i style="width:${hpPct}%"></i></span><b>${pts}<small>/${goal}</small></b></span>
          <span class="p3-stat"><small>SP</small><span class="p3-bar is-sp"><i style="width:${xpPct}%"></i></span><b>${xpPct}<small>%</small></b></span>
        </div>
      </div>
      <div class="p3-st-foot">
        <span class="p3-tag" style="--rc:${rk.color}"><i aria-hidden="true"></i>Rang <b>${rk.id}</b></span>
        <span class="p3-st-left">${left ? `Noch <b>${left} P</b> bis zum Tagesziel` : '<b>Tagesziel geschafft!</b>'}</span>
      </div>
    </section>
    <section class="p3-list">
      <h2 class="p3-list-head">Liste</h2>
      ${links}
    </section>`;
}

// =====================================================================
// DOM-Teile außerhalb von #app: Meer, Menü, Tageswechsel, Übergang
// =====================================================================
let last = { route: null, state: null };
let sea = null;

const BUBBLES = [
  [8, 10, 13, 0], [18, 6, 11, 5], [27, 14, 16, 2], [39, 8, 12, 8], [48, 5, 10, 3], [57, 12, 15, 10],
  [66, 7, 12, 1], [74, 16, 18, 6], [83, 9, 13, 4], [91, 6, 11, 9], [34, 4, 9, 12], [62, 5, 10, 14],
];
const bubbles = () => BUBBLES.map(([x, s, d, t]) => `<i style="--x:${x}%;--s:${s}px;--d:${d}s;--t:-${t}s"></i>`).join('');
function mountSea() {
  if (sea?.isConnected) return sea;
  sea = document.createElement('div');
  sea.className = 'p3-sea';
  sea.setAttribute('aria-hidden', 'true');
  sea.innerHTML = `
    <div class="p3-rays"></div>
    <div class="p3-caustic"></div>
    <div class="p3-caustic is-b"></div>
    <div class="p3-ghost"></div>
    <div class="p3-bubbles">${bubbles()}</div>`;
  document.body.prepend(sea);
  return sea;
}

export function p3Cleanup() {
  sea?.remove();
  sea = null;
  closeMenu(true);
  document.querySelector('.p3-day')?.remove();
  document.querySelector('.p3-wipe')?.remove();
  document.documentElement.classList.remove('p3-dh');
  last = { route: null, state: null };
}

// Nach jedem render() (nur wenn html.td-p3 aktiv ist)
export function p3After(route, state) {
  const changed = last.route !== null && route !== last.route;
  const first = last.route === null;
  last = { route, state };
  const s = mountSea();
  const w = pageOf(route).word;
  const ghost = s.querySelector('.p3-ghost');
  if (ghost.textContent !== w) {
    ghost.textContent = w;
    ghost.classList.remove('is-in');
    void ghost.offsetWidth;
    ghost.classList.add('is-in');
  }
  document.documentElement.classList.toggle('p3-dh', new Date().getHours() === 0);
  if (changed) {
    closeMenu();
    wipe();
  }
  if (first || changed) dayChange();
}

// ---------- Seitenwechsel: schneller Lichtschnitt quer übers Bild ----------
let wipeT = null;
function wipe() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelector('.p3-wipe')?.remove();
  const el = document.createElement('div');
  el.className = 'p3-wipe';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i></i><i></i>';
  document.body.append(el);
  clearTimeout(wipeT);
  wipeT = setTimeout(() => el.remove(), 650);
}

// ---------- Pausenmenü ----------
let menuEl = null;
function openMenu() {
  const state = last.state;
  if (!state || menuEl) return;
  const route = last.route || 'home';
  const lv = levelInfo(state.totalPoints || 0);
  const goal = state.dailyGoal || 100;
  const pts = todayPoints(state);
  const xpPct = lv.isMax ? 100 : Math.round((lv.xpIntoLevel / lv.xpNeeded) * 100);
  const hpPct = Math.min(100, Math.round((pts / goal) * 100));
  const curIdx = Math.max(
    0,
    MENU.findIndex((m) => m.route === route || (m.route === 'quests' && activeCategories().some((c) => c.id === route)))
  );
  const items = MENU.map(
    (m, i) => `
      <a class="p3-mi${i === curIdx ? ' is-sel' : ''}" href="${m.href}" style="--k:${i};--x:${MENU_X[i]}px" data-guide="${esc(m.guide)}">
        <span>${m.label}</span>
      </a>`
  ).join('');
  menuEl = document.createElement('div');
  menuEl.className = 'p3-menu';
  menuEl.setAttribute('role', 'dialog');
  menuEl.setAttribute('aria-modal', 'true');
  menuEl.setAttribute('aria-label', 'Menü');
  menuEl.innerHTML = `
    <div class="p3-mm-bg" aria-hidden="true"><div class="p3-rays"></div><div class="p3-caustic"></div><div class="p3-bubbles">${bubbles()}</div></div>
    <div class="p3-mm-word" aria-hidden="true"><span>MENÜ</span></div>
    <div class="p3-mm-face" aria-hidden="true"><img src="${artPose}" alt="" /></div>
    <a class="p3-wallet is-menu" href="#/kapseln"><b>🪙 ${fmt(state.tokens)}</b><small>aktuelles Guthaben</small></a>
    <div class="p3-party">
      <div class="p3-pm">
        <span class="p3-pm-face"><img src="${artFace}" alt="" /></span>
        <span class="p3-pm-bars">
          <span class="p3-pm-lv">Lv ${lv.level}</span>
          <span class="p3-bar is-hp"><i style="width:${hpPct}%"></i></span>
          <span class="p3-bar is-sp"><i style="width:${xpPct}%"></i></span>
        </span>
      </div>
      <div class="p3-pm is-navi">
        <span class="p3-pm-face">${koraImg('neutral', 40)}</span>
        <span class="p3-pm-tag">Navi</span>
      </div>
    </div>
    <nav class="p3-mm-list" aria-label="Seiten">${items}</nav>
    <div class="p3-mm-foot">
      <div class="p3-guide is-menu"><span>${esc(MENU[curIdx].guide)}</span><small>Command</small></div>
      <button class="p3-prompt" type="button" data-p3="close"><i aria-hidden="true">B</i>Schließen</button>
    </div>`;
  document.body.append(menuEl);
  document.body.classList.add('p3-menu-open');
  menuEl.querySelector('.p3-mi.is-sel')?.focus({ preventScroll: true });
}

function closeMenu(now = false) {
  if (!menuEl) return;
  const el = menuEl;
  menuEl = null;
  document.body.classList.remove('p3-menu-open');
  if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) return el.remove();
  el.classList.add('is-closing');
  setTimeout(() => el.remove(), 260);
}

// Auswahl wandert mit dem Finger: Punkt wird rot, Hinweis unten passt sich an
function selectItem(mi) {
  if (!menuEl || !mi) return;
  for (const x of menuEl.querySelectorAll('.p3-mi.is-sel')) x.classList.remove('is-sel');
  mi.classList.add('is-sel');
  const g = menuEl.querySelector('.p3-guide span');
  if (g) g.textContent = mi.dataset.guide || '';
}

document.addEventListener('click', (e) => {
  const t = e.target.closest?.('[data-p3]');
  if (t?.dataset.p3 === 'menu') return openMenu();
  if (t?.dataset.p3 === 'close') return closeMenu();
  if (!menuEl) return;
  const mi = e.target.closest('.p3-mi, .p3-wallet.is-menu');
  if (mi) {
    selectItem(mi.matches('.p3-mi') ? mi : null);
    // gleiche Seite → kein hashchange, also selbst schließen
    const href = mi.getAttribute('href');
    if (href === location.hash || (href === '#/' && (location.hash === '' || location.hash === '#/'))) {
      e.preventDefault();
      closeMenu();
    }
    return;
  }
  // Tippen ins Leere schließt
  if (!e.target.closest('.p3-mm-list, .p3-party, .p3-mm-foot')) closeMenu();
});
document.addEventListener('pointerdown', (e) => {
  if (menuEl) selectItem(e.target.closest?.('.p3-mi'));
});
document.addEventListener('pointerover', (e) => {
  if (menuEl && e.pointerType === 'mouse') selectItem(e.target.closest?.('.p3-mi'));
});
document.addEventListener('keydown', (e) => {
  if (!menuEl) return;
  if (e.key === 'Escape') return closeMenu();
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const all = [...menuEl.querySelectorAll('.p3-mi')];
  const i = all.findIndex((x) => x.classList.contains('is-sel'));
  const next = all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length];
  selectItem(next);
  next.focus({ preventScroll: true });
});

// ---------- Tageswechsel: Kalender-Animation (einmal pro Tag) ----------
const DAY_KEY = 'kora-p3-day';
const keyOf = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function dayChange() {
  const now = new Date();
  try {
    if (localStorage.getItem(DAY_KEY) === keyOf(now)) return;
    localStorage.setItem(DAY_KEY, keyOf(now));
  } catch {
    return;
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.body.classList.contains('is-onboarding')) return;
  const days = [-3, -2, -1, 0, 1, 2, 3]
    .map((i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      const wd = d.getDay();
      return `
        <span class="p3-dd${i === 0 ? ' is-today' : ''}${wd === 0 ? ' is-sun' : wd === 6 ? ' is-sat' : ''}" style="--i:${i}">
          <span class="p3-dd-n"><b>${d.getDate()}</b><small>${WD[wd]}</small></span>
          ${moonSvg(moonPhase(d), 'p3-dd-moon')}
        </span>`;
    })
    .join('');
  const el = document.createElement('div');
  el.className = 'p3-day';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="p3-day-band"></div>
    <div class="p3-day-head"><span><b>${now.getFullYear()}</b><small>${MONTHS[now.getMonth()]}</small></span><strong>${now.getMonth() + 1}</strong></div>
    <div class="p3-day-ring"><i></i><i></i></div>
    <div class="p3-day-line"></div>
    <div class="p3-day-track">${days}</div>
    <div class="p3-day-tod">${timeOfDay(now.getHours())}</div>`;
  document.body.append(el);
  const end = () => {
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 380);
  };
  const t = setTimeout(end, 3100);
  el.addEventListener('click', () => {
    clearTimeout(t);
    end();
  });
}
