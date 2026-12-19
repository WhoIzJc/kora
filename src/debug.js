// Debug-Menü – nur für Jesse.
// Öffnen: Profil → „🛠️ Debug“ (bei den Simulieren-Knöpfen) · beim Imitieren auch oben im Banner.
// (Alter Weg geht weiter: Einstellungen → 5× schnell auf „Interessen“.)
// "Imitieren" legt Jesses echte Daten beiseite und lädt ein Test-Profil einer anderen Person,
// das schon eine Weile existiert. "Zurück zu <dir>" stellt alles exakt wieder her.
import { PROFILES, presetAvatar, mainQuests, mainStepDone, mainDoneCount, activeDays, availableQuests, lockedQuestCount, oneTimeQuests } from './profiles.js';
import { dayKey, addEntry, saveState } from './store.js';
import { levelInfo } from './level.js';
import { categories } from './categories.js';
import { esc, isDevName } from './util.js';
import { ownsProfile } from './account.js';

const STATE_KEY = 'level-notizen-v1';
const REAL_KEY = 'kora-debug-real';
const TAPS_NEEDED = 5;
const TAP_WINDOW = 3000;

// Test-Profile: bei allen gleich
const FAKE_DAYS = 30; // Standard – im Menü wählbar (Neu / 7 / 30 / 90 Tage)
export const FAKE_DAY_CHOICES = [0, 7, 30, 90];
let fakeDays = FAKE_DAYS;
export const setFakeDays = (n) => { fakeDays = FAKE_DAY_CHOICES.includes(n) ? n : FAKE_DAYS; };
const FAKE_DAY = { sport: 30, struktur: 25, leben: 35, soziales: 20 };
const FAKE_TOKENS = 500;

const avatarOrLetter = (n) => (presetAvatar(n) ? `<img src="${presetAvatar(n)}" alt="" />` : `<b class="debug-letter">${cap(n).slice(0, 1)}</b>`);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function isImitating() {
  try {
    return localStorage.getItem(REAL_KEY) !== null;
  } catch {
    return false;
  }
}

function realName(state) {
  if (!isImitating()) return state.name;
  try {
    return JSON.parse(localStorage.getItem(REAL_KEY))?.name || '';
  } catch {
    return '';
  }
}

export function debugAllowed(state) {
  const n = realName(state);
  return isDevName(n) && ownsProfile(n);
}
// 👑 Admin (Kora-Nachrichten & Punkte verschicken) – nur Jesse
export function adminAllowed(state) {
  return !isImitating() && realName(state).trim().toLowerCase() === 'jesse' && ownsProfile('jesse');
}
const realCap = (state) => cap(realName(state).trim().toLowerCase() || 'dir');

let taps = [];
// true, wenn das Menü jetzt aufgehen soll
export function debugTap(state) {
  if (!debugAllowed(state)) return false;
  const now = Date.now();
  taps = [...taps.filter((t) => now - t < TAP_WINDOW), now];
  if (taps.length < TAPS_NEEDED) return false;
  taps = [];
  return true;
}

function fakeState(name) {
  const p = PROFILES[name];
  const history = {};
  const d = new Date();
  for (let i = 1; i <= fakeDays; i++) {
    d.setDate(d.getDate() - 1);
    history[dayKey(d)] = { ...FAKE_DAY };
  }
  const perDay = Object.values(FAKE_DAY).reduce((a, b) => a + b, 0);
  return {
    name: cap(name),
    totalPoints: perDay * fakeDays,
    tokens: fakeDays ? FAKE_TOKENS : 0,
    dailyGoal: 100,
    history,
    interests: [...(p?.interests || [])],
    socialMedia: p?.socialMedia ?? false,
    koraMet: fakeDays > 0, // „Neu“ = wie beim allerersten Öffnen
    startGift: 200,
    introsSeen: [], // Begrüßung kommt beim Imitieren nochmal – zum Ausprobieren
    seenSpecials: [],
  };
}

export function startImitation(name) {
  if (!isImitating()) localStorage.setItem(REAL_KEY, localStorage.getItem(STATE_KEY) || '{}');
  localStorage.setItem(STATE_KEY, JSON.stringify(fakeState(name)));
}

export function stopImitation() {
  const real = localStorage.getItem(REAL_KEY);
  if (real === null) return;
  localStorage.setItem(STATE_KEY, real);
  localStorage.removeItem(REAL_KEY);
}

export function debugBanner(state) {
  if (!isImitating()) return '';
  return `
    <div class="debug-banner">
      <span>🛠️ Du bist gerade <strong>${esc(state.name)}</strong></span>
      <a href="#/debug">Menü</a>
      <button data-action="debug-stop">Zurück zu ${esc(realCap(state))}</button>
    </div>`;
}

// ---------------------------------------------------------------- ⏩ Fortschritt simulieren
// Alles hier wirkt nur beim Imitieren (Jesses echte Daten bleiben unangetastet).
// „Tage vorspulen“ füllt den Verlauf rückwärts ab gestern auf (erster freier Tag) – für die App
// ist das dasselbe wie gelebte Tage: aktive Tage, Level, Rang, Serien, Quest-Freischaltungen, Erfolge.

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// Ein typischer Tag dieser Person: 60–140 % vom Tagesziel, verteilt auf ihre Kategorien,
// dazu 1–3 ihrer eigenen Quests im Zähler (damit Erfolge mitwachsen).
function fakeDay(state) {
  const own = PROFILES[state.name.trim().toLowerCase()]?.tasks || [];
  const cats = [...new Set([...own.map((t) => t.cat), 'sport', 'struktur', 'leben', 'soziales'])];
  const total = Math.round((state.dailyGoal || 100) * (0.6 + Math.random() * 0.8));
  const day = Object.fromEntries(categories.map((c) => [c.id, 0]));
  let left = total;
  while (left > 0) {
    const p = Math.min(left, rnd(10, 30));
    day[cats[rnd(0, cats.length - 1)]] += p;
    left -= p;
  }
  state.taskCount = { ...(state.taskCount || {}) };
  for (let i = rnd(1, 3); i > 0 && own.length; i--) {
    const id = own[rnd(0, own.length - 1)].id;
    state.taskCount[id] = (state.taskCount[id] || 0) + 1;
  }
  return { day, total };
}

// n Tage dazu (ohne Lücke, rückwärts ab gestern) – gibt zurück, wie viele Punkte das waren
export function simDays(state, n) {
  const d = new Date();
  let added = 0;
  let pts = 0;
  for (let guard = 0; added < n && guard < 3000; guard++) {
    d.setDate(d.getDate() - 1);
    const key = dayKey(d);
    if (state.history[key] && Object.values(state.history[key]).some((p) => p > 0)) continue;
    const { day, total } = fakeDay(state);
    state.history[key] = day;
    state.totalPoints += total;
    state.tokens = (state.tokens || 0) + Math.min(total, 300);
    pts += total;
    added++;
  }
  saveState(state);
  return pts;
}

// Tagesziel heute füllen (eine Sammel-Buchung, rückgängig machbar wie jede Quest)
export function simFillToday(state) {
  const today = Object.values(state.history[dayKey()] || {}).reduce((a, b) => a + b, 0);
  const missing = (state.dailyGoal || 100) - today;
  if (missing <= 0) return 0;
  addEntry(state, { task: 'debug-sim', cat: 'leben', variant: 0, label: '🛠️ Simulierte Quests', points: missing });
  return missing;
}

// Nächste freigeschaltete Einmal-Quest erledigen
export function simNextQuest(state) {
  const q = availableQuests(state)[0];
  if (!q) return null;
  state.questDone[q.id] = dayKey();
  addEntry(state, { task: `quest:${q.id}`, cat: q.cat, variant: 0, label: q.title, points: q.points });
  return q;
}

// Eine Main Quest (oder die erste offene) eine Etappe weiter
export function simMainStep(state, id) {
  const list = mainQuests(state);
  const m = list.find((x) => (id ? x.id === id : mainDoneCount(state, x) < x.steps.length));
  if (!m) return null;
  const i = m.steps.findIndex((_, j) => !mainStepDone(state, m, j));
  const step = m.steps[i];
  if (!step) return null;
  const key = m.free ? `${m.id}.${i}` : m.id;
  state.mainDone[key] = m.free ? 1 : i + 1;
  addEntry(state, { task: m.free ? `main:${key}:0` : `main:${m.id}:${i}`, cat: m.cat, variant: 0, label: `${m.title} · ${step.label}`, points: step.points });
  return { m, step };
}

// ▶️ Auto-Lauf: ein Schritt = ein Tag; dabei ab und zu eine Quest (30 %) oder Main-Etappe (12 %)
export function simAutoStep(state) {
  simDays(state, 1);
  const r = Math.random();
  if (r < 0.12) simMainStep(state);
  else if (r < 0.42) simNextQuest(state);
}

export function simReset(name) {
  localStorage.setItem(STATE_KEY, JSON.stringify(fakeState(name)));
}

function statusHtml(state) {
  const lv = levelInfo(state.totalPoints);
  const mains = mainQuests(state)
    .map((m) => {
      const done = mainDoneCount(state, m);
      return `<li><span>${m.icon} ${esc(m.title)}</span><b>${done}/${m.steps.length}</b>
        <button class="debug-mini" data-action="debug-main" data-main="${m.id}" ${done >= m.steps.length ? 'disabled' : ''}>+1</button></li>`;
    })
    .join('');
  const all = oneTimeQuests(state).length;
  const doneQ = Object.keys(state.questDone || {}).length;
  return `
    <div class="debug-stats">
      <div><b>${activeDays(state)}</b><span>aktive Tage</span></div>
      <div><b>${lv.level}</b><span>Level</span></div>
      <div><b>${state.totalPoints.toLocaleString('de-DE')}</b><span>Punkte</span></div>
      <div><b>${(state.tokens || 0).toLocaleString('de-DE')}</b><span>Tokens</span></div>
    </div>
    <p class="debug-line">Einmal-Quests: <b>${doneQ}</b> erledigt · <b>${availableQuests(state).length}</b> offen · <b>${lockedQuestCount(state)}</b> noch gesperrt (von ${all})</p>
    ${mains ? `<ul class="debug-mains">${mains}</ul>` : '<p class="debug-line">Keine Main Quest in diesem Profil.</p>'}`;
}

export function debugView(state, { autoOn = false } = {}) {
  const imit = isImitating();
  const people = Object.keys(PROFILES)
    .filter((n) => n !== realName(state).trim().toLowerCase())
    .map(
      (n) => `
      <button class="debug-person ${state.name.toLowerCase() === n ? 'is-on' : ''}" data-action="debug-as" data-name="${n}">
        ${avatarOrLetter(n)}
        <span>${cap(n)}</span>
      </button>`
    )
    .join('');
  const dayChips = FAKE_DAY_CHOICES.map(
    (n) => `<button class="set-btn is-quiet ${fakeDays === n ? 'is-on' : ''}" data-action="debug-days" data-days="${n}">${n ? `${n} Tage` : '✨ Neu'}</button>`
  ).join('');
  return `
    <div class="tab-page settings">
      <a class="back" href="#/profil">‹ Profil</a>
      <h1 class="page-title">🛠️ Debug</h1>
      ${
        imit
          ? ''
          : adminAllowed(state) ? '<a class="set-btn admin-link" href="#/admin">👑 Admin – Kora Nachrichten &amp; Punkte verschicken lassen</a>' : ''
      }
      ${
        imit
          ? `<section class="set-card">
        <h3>⏩ Fortschritt simulieren – ${esc(state.name)}</h3>
        ${statusHtml(state)}
        <div class="set-chips">
          <button class="set-btn is-quiet" data-action="debug-sim" data-n="1">+1 Tag</button>
          <button class="set-btn is-quiet" data-action="debug-sim" data-n="7">+7 Tage</button>
          <button class="set-btn is-quiet" data-action="debug-sim" data-n="30">+30 Tage</button>
          <button class="set-btn is-quiet" data-action="debug-fill">⭕ Heute voll</button>
          <button class="set-btn is-quiet" data-action="debug-quest">✅ Nächste Quest</button>
          <button class="set-btn is-quiet" data-action="debug-main">🏆 Main-Etappe</button>
        </div>
        <button class="set-btn debug-auto ${autoOn ? 'is-on' : ''}" data-action="debug-auto">${autoOn ? '⏸️ Auto-Lauf stoppen' : '▶️ Auto-Lauf: jede Sekunde ein Tag'}</button>
        <p class="debug-line">Auto-Lauf erledigt nebenbei Quests und Main-Etappen – so siehst du, wie sich alles über Wochen entwickelt.</p>
        <button class="set-btn is-quiet debug-back" data-action="debug-reset">🔄 ${esc(state.name)} neu starten</button>
      </section>`
          : ''
      }
      <section class="set-card">
        <h3>Profil imitieren</h3>
        <p>Start mit so viel Verlauf:</p>
        <div class="set-chips debug-days">${dayChips}</div>
        <p>Deine echten Daten bleiben sicher beiseitegelegt.</p>
        <div class="debug-people">${people}</div>
        ${imit ? `<button class="set-btn debug-back" data-action="debug-stop">↩ Zurück zu ${esc(realCap(state))}</button>` : ''}
      </section>
      <section class="set-card">
        <h3>Werkzeuge</h3>
        <div class="set-chips">
          <button class="set-btn is-quiet" data-action="debug-intro">👋 Begrüßung nochmal</button>
          <button class="set-btn is-quiet" data-action="debug-tokens">🪙 +500 Tokens</button>
        </div>
        ${imit ? '' : '<p class="debug-warn">Werkzeuge wirken auf das gerade aktive Profil – also gerade auf deine echten Daten. Fortschritt simulieren geht nur beim Imitieren.</p>'}
      </section>
    </div>`;
}

// Knopf fürs Profil (neben „Test-Design“, „Uli/Hanna simulieren“)
export function debugButton(state) {
  if (!debugAllowed(state)) return '';
  return '<a class="set-btn is-quiet garf-sim-btn" href="#/debug">🛠️ Debug</a>';
}
