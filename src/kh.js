// 🗝️ Test-Design „Kingdom“ – im Stil von Kingdom Hearts II & Birth by Sleep (nur Jesse & Laurin, im Profil an/aus).
// Liegt wie „Hyrule“ und „Reload“ über „Klar“ (html.td.td-dark.td-kh) und baut viel um:
// · Welten:   jede Seite ist eine eigene Welt mit eigenem Himmel und eigenem Rahmen ums
//             Befehlsmenü (Dämmerstadt, Station, Weißer Raum, Weihnachtsstadt …).
//             Beim Wechsel: kurz schwarz wie beim Laden, dann Welt- und Ortsname oben links
// · Unten:    statt der Leiste das Befehlsmenü (COMMAND) links – mit Reaktionsbefehl obendrauf und
//             Befehlsleiste wie in BbS (voll = Tagesziel → „HOCHFORM“) – und rechts die HP-Anzeige:
//             Jesses Foto im Kreis, grüner Ring + Balken = Tagesziel, blauer MP-Balken = Level-Fortschritt
// · Start:    Status-Fenster (Foto links, Werte rechts) + Missionen wie ein BbS-Deck (Nummern, Ladebalken, Krone)
// · Menüs:    wie in beiden Spielen: „MENU“-Reiter, Linie mit Knick, roter Unterreiter, Ort in Gold.
//             Seiten wie Status, System, Shop sind „Menü-Seiten“: Welt bleibt dahinter, aber blau getönt mit Streifen
// · Pause:    Punkte links (dunkel, gewählt = rot + weißer Handschuh), Party mit Namensschildern & LV/HP/MP,
//             Tokens & Zeit links unten, Beschreibung des gewählten Punkts ganz unten
import './kh.css';
import { activeCategories } from './categories.js';
import { dayKey, dayPoints, todayPoints, entriesToday, recentPoints } from './store.js';
import { streakOf } from './streak.js';
import { allTasks, taskActive } from './tasks.js';
import { levelInfo } from './level.js';
import { rankInfo, RANK_DAYS } from './rank.js';
import { koraImg } from './kora.js';
import { esc } from './util.js';
import { tdAllowed } from './td.js';
// Jesses Fotos (freigestellt, dieselben wie im Persona-Design)
import artPose from './p3/jesse-pose.webp';
import artFace from './p3/jesse-face.webp';

export const khOn = (state) => tdAllowed(state) && state?.kh === true && state?.hyrule !== true && state?.p3 !== true;
export const khToast = (state) => (khOn(state) ? '🗝️ Kingdom-Design – nur du siehst das' : '🗝️ Kingdom-Design aus');

const fmt = (n) => Number(n || 0).toLocaleString('de-DE');

// ---------- Welten: jede Seite hat ihren eigenen Ort ----------
// menu: true = Menü-Seite (oben „MENU“-Reiter statt Ortsname, Welt dahinter blau getönt)
const WORLDS = {
  home: { w: 'dusk', world: 'Dämmerstadt', area: 'Heute' },
  quests: { w: 'station', world: 'Station des Erwachens', area: 'Quests' },
  journal: { w: 'white', world: 'Weißer Raum', area: 'Journal', menu: true },
  kapseln: { w: 'xmas', world: 'Weihnachtsstadt', area: 'Shop', menu: true },
  freunde: { w: 'castle', world: 'Schlossgarten', area: 'Party', menu: true },
  profil: { w: 'island', world: 'Inselstrand', area: 'Status', menu: true },
  statistik: { w: 'data', world: 'Datenraum', area: 'Statistik', menu: true },
  einstellungen: { w: 'grey', world: 'Graue Stadt', area: 'System', menu: true },
};
function worldOf(route) {
  if (WORLDS[route || 'home']) return WORLDS[route || 'home'];
  const c = activeCategories().find((x) => x.id === route);
  if (c) return { w: 'station', world: 'Station des Erwachens', area: c.short || c.name, cat: true };
  return { w: 'grey', world: 'Graue Stadt', area: 'Menü', menu: true };
}

// Schlüssel-Symbol hinter dem ausgewählten Befehl
const KEY = '<svg class="kh-key" viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.3 10.3 20 20M15.6 15.6l2.6-2.6M18 18l2.2-2.2"/></svg>';
// Linie unter dem „MENU“-Reiter mit Knick (wie in BbS)
const NOTCH = '<svg class="kh-notch" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2H236L248 12H400" vector-effect="non-scaling-stroke"/></svg>';
// Krone für Befehle auf Maximum (wie die Kronen im BbS-Deck)
const CROWN = '<svg class="kh-crown" viewBox="0 0 20 14" aria-hidden="true"><path d="M1.5 12.5 2.5 3l5 4.2L10 1l2.5 6.2 5-4.2 1 9.5Z"/></svg>';

// Heute: Punkte, Ziel, Anteil
function dayInfo(state) {
  const goal = state.dailyGoal || 100;
  const pts = todayPoints(state);
  return { goal, pts, hp: Math.min(100, Math.round((pts / goal) * 100)), max: pts >= goal };
}
const mpOf = (lv) => (lv.isMax ? 100 : Math.round((lv.xpIntoLevel / lv.xpNeeded) * 100));

// ---------- Oben auf jeder Seite: Welt/Ort + Tokens – auf Menü-Seiten der Menü-Kopf ----------
export function khTop(state, route) {
  const wd = worldOf(route);
  const munny = `<a class="kh-munny" href="#/kapseln" aria-label="${fmt(state.tokens)} Tokens"><i class="kh-orb" aria-hidden="true"></i><b>${fmt(state.tokens)}</b></a>`;
  if (wd.menu)
    return `
    <div class="kh-top is-menu">
      <div class="kh-mh-row"><span class="kh-tag" aria-hidden="true">Menu</span>${munny}</div>
      ${NOTCH}
      <div class="kh-mh-sub"><span class="kh-crumb">${esc(wd.area)}<i aria-hidden="true"></i></span><span class="kh-goldloc">${esc(wd.world)}</span></div>
    </div>`;
  return `
    <div class="kh-top">
      <div class="kh-loc"><small>${esc(wd.world)}</small><b>${esc(wd.area)}</b></div>
      ${munny}
    </div>`;
}

// ---------- Unten: Befehlsmenü + HP-Anzeige ----------
function reaction(route) {
  if (route === 'home') return '<button class="kh-react" type="button" data-action="game-open"><i aria-hidden="true">△</i>Spielen</button>';
  if (worldOf(route).cat) return '<a class="kh-react" href="#/quests"><i aria-hidden="true">△</i>Zurück</a>';
  return '<a class="kh-react" href="#/"><i aria-hidden="true">△</i>Heute</a>';
}
const SLOTS = [
  { key: 'quests', href: '#/quests', label: 'Quests' },
  { key: 'journal', href: '#/journal', label: 'Journal' },
  { key: 'kapseln', href: '#/kapseln', label: 'Shop' },
  { key: 'menu', label: 'Menü' },
];
function selSlot(route) {
  if (route === 'home' || route === 'quests' || worldOf(route).cat) return 'quests';
  if (route === 'journal' || route === 'kapseln') return route;
  return 'menu';
}

function gauge(state) {
  const { goal, pts, hp, max } = dayInfo(state);
  const lv = levelInfo(state.totalPoints || 0);
  const mp = mpOf(lv);
  // Ring um das Foto (rechte Hälfte) und weiter als Balken nach links – füllt sich vom Ring aus
  const d = 'M152 9A45 45 0 0 1 152 99L16 99';
  // Kora: Ring = Anteil der Kategorien mit Punkten heute
  const cats = activeCategories(state);
  const today = dayPoints(state);
  const party = cats.length ? Math.round((cats.filter((c) => today[c.id]).length / cats.length) * 100) : 0;
  return `
    <a class="kh-party" href="#/" aria-label="Kora: ${party}% der Bereiche heute" style="--p:${party}">
      <span class="kh-party-ring">${koraImg('neutral', 40)}</span>
    </a>
    <a class="kh-gauge${max ? ' is-max' : ''}" href="#/profil" aria-label="Heute ${pts} von ${goal} Punkten, Level ${lv.level}">
      <svg viewBox="0 0 206 112" aria-hidden="true">
        <path d="${d}" class="g-edge"/>
        <path d="${d}" class="g-track"/>
        <path d="${d}" class="g-hp" pathLength="100" stroke-dasharray="${hp} 100"/>
        <circle cx="152" cy="54" r="39" class="g-face"/>
      </svg>
      <img class="kh-face" src="${artFace}" alt="" />
      <span class="kh-drive"><b>LV</b>${max ? '<i>MAX</i>' : ''}<strong>${lv.level}</strong></span>
      <span class="kh-mp"><span class="kh-mp-bar"><i style="width:${mp}%"></i></span><b>MP</b></span>
    </a>`;
}

export function khDock(route, state) {
  const sel = selSlot(route);
  const slots = SLOTS.map((s) => {
    const on = s.key === sel;
    const inner = `<span>${s.label}</span>${on ? KEY : ''}`;
    return s.href
      ? `<a class="kh-slot${on ? ' is-sel' : ''}" href="${s.href}">${inner}</a>`
      : `<button class="kh-slot${on ? ' is-sel' : ''}" type="button" data-kh="menu">${inner}</button>`;
  }).join('');
  // Befehlsleiste wie in BbS: füllt sich mit den Punkten von heute, voll = Tagesziel → „HOCHFORM“
  const { hp, max } = dayInfo(state);
  return `
    <div class="kh-hud">
      <div class="kh-cmd${max ? ' is-style' : ''}">
        ${reaction(route)}
        <div class="kh-cmd-head" aria-hidden="true"><span>${max ? 'Hochform' : 'Command'}</span></div>
        <span class="kh-cg" aria-hidden="true"><i style="width:${hp}%"></i></span>
        <nav class="kh-slots" aria-label="Befehle">${slots}</nav>
      </div>
      ${gauge(state)}
    </div>`;
}

// ---------- Startseite: Status-Fenster + Missionen ----------
export function khHome(state) {
  const goal = state.dailyGoal || 100;
  const pts = todayPoints(state);
  const lv = levelInfo(state.totalPoints || 0);
  const rk = rankInfo(Object.values(recentPoints(state, RANK_DAYS)).reduce((a, b) => a + b, 0)).rank;
  const next = lv.isMax ? '—' : fmt(lv.xpNeeded - lv.xpIntoLevel);
  const today = dayPoints(state);
  const done = entriesToday(state);
  const share = goal / activeCategories(state).length;
  const rows = activeCategories(state)
    .map((c, i) => {
      const list = allTasks().filter((t) => t.cat === c.id && taskActive(state, t));
      const touched = list.filter((t) => done.some((e) => e.task === t.id)).length;
      const p = today[c.id] || 0;
      const max = p >= share;
      // Ladebalken wie bei den Deck-Befehlen: Anteil am fairen Teil des Tagesziels
      const fill = Math.min(100, Math.round((p / share) * 100));
      return `
        <a class="kh-row${p ? ' has-pts' : ''}${max ? ' is-max' : ''}" href="#/${c.id}" style="--k:${i}" aria-label="${esc(c.name)}: ${p} Punkte">
          <span class="kh-row-no" aria-hidden="true">${i + 1}</span>
          <span class="kh-row-gem" aria-hidden="true">${c.icon}</span>
          <span class="kh-row-name"><b>${esc(c.short || c.name)}</b><small>${touched} von ${list.length} heute</small></span>
          <span class="kh-row-pts${max ? ' is-max' : ''}">${max ? `${CROWN}MAX` : `${p}<small>P</small>`}</span>
          <span class="kh-row-cg" aria-hidden="true"><i style="width:${fill}%"></i></span>
        </a>`;
    })
    .join('');
  const stat = (k, v, cls = '') => `<span class="kh-stat${cls}"><small>${k}</small><b>${v}</b></span>`;
  return `
    <section class="kh-status" aria-label="Status: heute ${pts} von ${goal} Punkten">
      <div class="kh-status-art" aria-hidden="true"><img src="${artPose}" alt="" /></div>
      <div class="kh-status-box">
        <div class="kh-status-name"><b>${esc(state.name)}</b><span>Lv <strong>${lv.level}</strong></span></div>
        ${stat('HP', `${pts}<small>/${goal}</small>`, ' is-hp')}
        ${stat('MP', `${lv.isMax ? 100 : Math.round((lv.xpIntoLevel / lv.xpNeeded) * 100)}<small>%</small>`, ' is-mp')}
        ${stat('EXP', fmt(state.totalPoints))}
        ${stat('Nächstes Lv', next)}
        ${stat('Rang', `<i style="--rc:${rk.color}">${rk.id}</i>`)}
        <p class="kh-status-left">${pts >= goal ? '✦ Tagesziel geschafft!' : `Noch <b>${goal - pts} P</b> bis zum Tagesziel`}</p>
      </div>
    </section>
    <section class="kh-missions">
      <h2 class="kh-bar-title">Missionen</h2>
      <p class="kh-deck-head" aria-hidden="true"><b>Deck 1</b><span>Heute</span></p>
      ${rows}
    </section>`;
}

// =====================================================================
// DOM-Teile außerhalb von #app: Himmel, Ladeschwarz, Menü
// =====================================================================
let last = { route: null, state: null };
let sky = null;

const SPARKS = [
  [8, 14, 0], [22, 32, 3], [37, 9, 6], [51, 24, 1.5], [66, 12, 4], [79, 30, 2.5], [91, 18, 5], [15, 46, 7], [58, 42, 3.5], [84, 52, 6.5],
];
function mountSky() {
  if (sky?.isConnected) return sky;
  sky = document.createElement('div');
  sky.className = 'kh-sky';
  sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = `
    <div class="kh-sky-a"></div>
    <div class="kh-sky-b"></div>
    <div class="kh-sparks">${SPARKS.map(([x, y, t]) => `<i style="--x:${x}%;--y:${y}%;--t:-${t}s"></i>`).join('')}</div>`;
  document.body.prepend(sky);
  return sky;
}

export function khCleanup() {
  sky?.remove();
  sky = null;
  closeMenu(true);
  document.querySelector('.kh-warp')?.remove();
  delete document.documentElement.dataset.khw;
  delete document.documentElement.dataset.khm;
  last = { route: null, state: null };
}

// Nach jedem render() (nur wenn html.td-kh aktiv ist)
export function khAfter(route, state) {
  const changed = last.route !== null && route !== last.route;
  const first = last.route === null;
  last = { route, state };
  mountSky();
  const wd = worldOf(route);
  const worldChanged = document.documentElement.dataset.khw !== wd.w;
  document.documentElement.dataset.khw = wd.w;
  // Menü-Seiten: Welt bleibt dahinter, aber blau getönt mit Streifen (wie das Spiel im Pausenmenü)
  if (wd.menu) document.documentElement.dataset.khm = '';
  else delete document.documentElement.dataset.khm;
  if (changed) {
    closeMenu();
    if (worldChanged) warp();
  }
  // Welt- und Ortsname bzw. Menü-Kopf schieben sich herein (beim Öffnen und bei jedem Seitenwechsel)
  if (first || changed) document.querySelector('.kh-loc, .kh-top.is-menu')?.classList.add('is-in');
}

// ---------- Weltenwechsel: kurz schwarz wie beim Laden ----------
let warpT = null;
function warp() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelector('.kh-warp')?.remove();
  const el = document.createElement('div');
  el.className = 'kh-warp';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i></i>';
  document.body.append(el);
  clearTimeout(warpT);
  warpT = setTimeout(() => el.remove(), 700);
}

// ---------- Pausenmenü (KH2 + Birth by Sleep) ----------
const MENU = [
  { route: 'home', href: '#/', label: 'Start', desc: 'Zurück zu Heute – Status und Missionen des Tages.' },
  { route: 'quests', href: '#/quests', label: 'Quests', desc: 'Alle Quests nach Bereichen: erledigen und Punkte sammeln.' },
  { route: 'journal', href: '#/journal', label: 'Journal', desc: 'Schreib auf, was heute los war – Tagebuch und Fotos.' },
  { route: 'kapseln', href: '#/kapseln', label: 'Shop', desc: 'Kapseln ziehen, Farben und Designs holen – mit deinen Tokens.' },
  { route: 'freunde', href: '#/freunde', label: 'Party', desc: 'Deine Freunde: Scoreboard, Fotos und Nachrichten.' },
  { route: 'profil', href: '#/profil', label: 'Status', desc: 'Level, Rang, Stats und Erfolge im Überblick.' },
  { route: 'statistik', href: '#/statistik', label: 'Statistik', desc: 'Punkte, Serien, Rekorde und die letzten Wochen.' },
  { route: 'einstellungen', href: '#/einstellungen', label: 'System', desc: 'Foto, Tagesziel, Benachrichtigungen und Sicherung.' },
];
let menuEl = null;
function openMenu() {
  const state = last.state;
  if (!state || menuEl) return;
  const route = last.route || 'home';
  const wd = worldOf(route);
  const lv = levelInfo(state.totalPoints || 0);
  const { goal, pts } = dayInfo(state);
  const cats = activeCategories(state);
  const today = dayPoints(state);
  const areas = cats.filter((c) => today[c.id]).length;
  const cur = Math.max(0, MENU.findIndex((m) => m.route === route || (m.route === 'quests' && wd.cat)));
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  // „NEU!“ wie in KH2 – hier: Journal, solange heute noch nichts drinsteht
  const fresh = { journal: !(state.journal || []).some((j) => j.day === dayKey()) };
  const items = MENU.map(
    (m, i) =>
      `<a class="kh-mi${i === cur ? ' is-sel' : ''}" href="${m.href}" style="--k:${i}" data-desc="${esc(m.desc)}" data-label="${esc(m.label)}"><span>${m.label}</span>${fresh[m.route] ? '<em class="kh-new">Neu!</em>' : ''}</a>`
  ).join('');
  const row = (k, v) => `<span><small>${k}</small><b>${v}</b></span>`;
  menuEl = document.createElement('div');
  menuEl.className = 'kh-menu';
  menuEl.setAttribute('role', 'dialog');
  menuEl.setAttribute('aria-modal', 'true');
  menuEl.setAttribute('aria-label', 'Menü');
  menuEl.innerHTML = `
    <div class="kh-mm-bg" aria-hidden="true"></div>
    <header class="kh-mm-top">
      <span class="kh-tag">Menu</span>
      <button class="kh-mm-hint" type="button" data-kh="close"><i aria-hidden="true">○</i>Zurück</button>
    </header>
    ${NOTCH}
    <div class="kh-mm-sub">
      <span class="kh-crumb">${MENU[cur].label}<i aria-hidden="true"></i></span>
      <span class="kh-goldloc">${esc(wd.world)}</span>
    </div>
    <nav class="kh-mm-list" aria-label="Seiten">${items}</nav>
    <div class="kh-mm-stage" aria-hidden="true">
      <img class="kh-mm-jesse" src="${artPose}" alt="" />
      <span class="kh-mm-kora">${koraImg('stand', 86)}</span>
    </div>
    <div class="kh-mm-munny">
      ${row('Tokens', fmt(state.tokens))}
      ${row('Zeit', time)}
    </div>
    <div class="kh-mm-party">
      <div class="kh-pp">
        <b class="kh-pp-name">${esc(state.name)}</b>
        <span class="kh-pp-box">${row('LV', lv.level)}${row('HP', `${pts}/${goal}`)}${row('MP', `${mpOf(lv)}%`)}</span>
      </div>
      <div class="kh-pp">
        <b class="kh-pp-name">Kora</b>
        <span class="kh-pp-box">${row('Bereiche', `${areas}/${cats.length}`)}${row('Serie', streakOf(state))}${row('Heute', entriesToday(state).length)}</span>
      </div>
    </div>
    <p class="kh-mm-desc" aria-live="polite">${esc(MENU[cur].desc)}</p>`;
  document.body.append(menuEl);
  document.body.classList.add('kh-menu-open');
  menuEl.querySelector('.kh-mi.is-sel')?.focus({ preventScroll: true });
}

function closeMenu(now = false) {
  if (!menuEl) return;
  const el = menuEl;
  menuEl = null;
  document.body.classList.remove('kh-menu-open');
  if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) return el.remove();
  el.classList.add('is-closing');
  setTimeout(() => el.remove(), 240);
}

// Der Zeiger wandert mit dem Finger – im Menü und im Befehlsmenü
function select(el, sel) {
  if (!el) return;
  const box = el.parentElement;
  for (const x of box.querySelectorAll(`${sel}.is-sel`)) {
    x.classList.remove('is-sel');
    x.querySelector('.kh-key')?.remove();
  }
  el.classList.add('is-sel');
  if (sel === '.kh-slot' && !el.querySelector('.kh-key')) el.insertAdjacentHTML('beforeend', KEY);
  if (sel === '.kh-mi' && menuEl) {
    const d = menuEl.querySelector('.kh-mm-desc');
    if (d) d.textContent = el.dataset.desc || '';
    const c = menuEl.querySelector('.kh-mm-sub .kh-crumb');
    if (c) c.firstChild.textContent = el.dataset.label || '';
  }
}

document.addEventListener('click', (e) => {
  const t = e.target.closest?.('[data-kh]');
  if (t?.dataset.kh === 'menu') return openMenu();
  if (t?.dataset.kh === 'close') return closeMenu();
  if (!menuEl) return;
  const mi = e.target.closest('.kh-mi');
  if (mi) {
    select(mi, '.kh-mi');
    const href = mi.getAttribute('href');
    if (href === location.hash || (href === '#/' && (location.hash === '' || location.hash === '#/'))) {
      e.preventDefault();
      closeMenu();
    }
    return;
  }
  if (!e.target.closest('.kh-mm-list, .kh-mm-top, .kh-mm-party, .kh-mm-munny')) closeMenu();
});
document.addEventListener('pointerdown', (e) => {
  const slot = e.target.closest?.('.kh-slot');
  if (slot) return select(slot, '.kh-slot');
  if (menuEl) {
    const mi = e.target.closest?.('.kh-mi');
    if (mi) select(mi, '.kh-mi');
  }
});
document.addEventListener('keydown', (e) => {
  if (!menuEl) return;
  if (e.key === 'Escape') return closeMenu();
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const all = [...menuEl.querySelectorAll('.kh-mi')];
  const i = all.findIndex((x) => x.classList.contains('is-sel'));
  const next = all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length];
  select(next, '.kh-mi');
  next.focus({ preventScroll: true });
});
