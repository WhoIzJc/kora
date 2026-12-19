// Speichert alles direkt auf dem Gerät (localStorage).
//
// history: Punkte pro Tag und Kategorie (für Kreis, Rang, Stats – bleibt für immer)
// entries: einzelne erledigte Quests der letzten Tage (für "Heute erledigt" / Rückgängig)
// timer:   laufender Timer { taskId, minutes, start } oder null
// journal:     Journal-Einträge { id, t, day, text } – bleiben für immer
// customTasks: eigene Quests
// koraMet:     hat Kora sich schon vorgestellt?
import { categories } from './categories.js';
import { setCustomTasks, setProfileTasks, setProfileExtras } from './tasks.js';
import { profileFor } from './profiles.js';

const KEY = 'level-notizen-v1';
const DRAFT_KEY = 'level-notizen-journal-entwurf';
const KEEP_ENTRIES_DAYS = 14;

// Lokales Datum als JJJJ-MM-TT
export function dayKey(date = new Date()) {
  return date.toLocaleDateString('sv');
}

function emptyDay() {
  const points = {};
  for (const c of categories) points[c.id] = 0;
  return points;
}

function defaults() {
  return {
    name: '', // Spielername (aus dem Start-Menü)
    tokens: 0, // Tokens: 1 pro verdientem Punkt, aber ausgebbar (Slot Machine) – Punkte bleiben fürs Level
    socialMedia: null, // null = Kora hat noch nicht gefragt · true/false = Antwort
    taskPrefs: {}, // { questId: 'on' | 'off' } – Quests hinzugefügt / ausgeblendet
    photoDays: [], // Tage mit Foto des Tages (Bilder selbst liegen in IndexedDB, siehe photos.js)
    interests: [], // z. B. ['musik', 'natur'] – für die Daily Offers
    offers: null, // heutige Daily Offers { day, number, revealed, rerolled, items: [{ id, status, why }] }
    offerCount: 0, // wie viele Daily Offers es schon gab (#001, #002 …)
    offerHistory: [], // Angebote der letzten Tage (für Abwechslung)
    offerLog: {}, // { offerId: { a: angenommen, d: abgelehnt } } – daraus lernt Kora
    totalPoints: 0, // alle jemals gesammelten Punkte (= XP fürs Level)
    dailyGoal: 100, // so viele Punkte füllen den Kreis
    history: {}, // { 'JJJJ-MM-TT': { sport: 10, struktur: 0, leben: 5 } }
    entries: [],
    timer: null,
    journal: [],
    customTasks: [],
    koraMet: false,
    avatarData: null, // eigenes Profilbild (klein, als Daten-URL)
    avatarOff: false, // true = gar kein Bild, nur Anfangsbuchstabe
    questDone: {}, // { questId: 'JJJJ-MM-TT' } – erledigte Einmal-Quests
    mainDone: {}, // { mainQuestId: Anzahl geschaffter Etappen }
    introsSeen: [], // Profile, deren Begrüßung Kora schon gemacht hat
    capsules: {}, // { kapselId: Anzahl } – gezogene Kapseln
    seenSpecials: [], // einmalige Nachrichten, die schon gelesen wurden
    shareScore: true, // im gemeinsamen Scoreboard auftauchen (Freunde-Seite)
    sharePhotos: false, // Tagesfotos mit der Gruppe teilen – nur wenn man es selbst einschaltet
    moodLog: {}, // { 'JJJJ-MM-TT': 'super' | 'okay' | 'schlecht' | 'muede' } – aus dem Check-in mit Kora
  };
}

export function loadState() {
  let state;
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY));
    state = { ...defaults(), ...saved };
  } catch {
    state = defaults();
  }
  // Wer schon vor den Tokens gespielt hat, bekommt seine bisherigen Punkte als Start-Tokens
  if (saved && saved.tokens === undefined) state.tokens = state.totalPoints || 0;
  // Wer den alten Skill "Soziales" freigeschaltet hatte, wollte Social Media
  if (state.socialMedia == null && Array.isArray(saved?.skills) && saved.skills.includes('soziales')) state.socialMedia = true;
  delete state.skills;
  if (!state.taskPrefs || typeof state.taskPrefs !== 'object') state.taskPrefs = {};
  if (!Array.isArray(state.photoDays)) state.photoDays = [];
  if (!state.history || typeof state.history !== 'object') state.history = {};
  if (!Array.isArray(state.entries)) state.entries = [];
  if (!Array.isArray(state.journal)) state.journal = [];
  if (!Array.isArray(state.customTasks)) state.customTasks = [];
  if (!state.moodLog || typeof state.moodLog !== 'object') state.moodLog = {};
  for (const k of ['questDone', 'mainDone']) if (!state[k] || typeof state[k] !== 'object') state[k] = {};
  for (const k of ['introsSeen', 'seenSpecials', 'chatsSeen']) if (!Array.isArray(state[k])) state[k] = [];
  // Frage des Tages + was Kora sich über dich gemerkt hat
  for (const k of ['qotd', 'facts']) if (!state[k] || typeof state[k] !== 'object' || Array.isArray(state[k])) state[k] = {};
  // App-Icons gibt es im Shop nicht mehr: gekaufte Icons werden einmalig in Tokens zurückerstattet
  if (Array.isArray(state.owned?.icon)) {
    const price = { creme: 205, mint: 215, rosa: 220, lavendel: 225, ozean: 230, sonne: 235, nacht: 340, regenbogen: 420, gold: 950 };
    state.tokens = (state.tokens || 0) + state.owned.icon.reduce((sum, id) => sum + (price[id] || 0), 0);
    const { icon, ...rest } = state.owned;
    state.owned = rest;
    delete state.appIcon;
    if (saved) saveState(state);
  }
  // Wie oft jede Quest insgesamt erledigt wurde (für die Erfolge). Beim ersten Mal aus den letzten 14 Tagen.
  if (!state.taskCount || typeof state.taskCount !== 'object') {
    state.taskCount = {};
    for (const e of state.entries || []) if (e.task) state.taskCount[e.task] = (state.taskCount[e.task] || 0) + 1;
  }
  setCustomTasks(state.customTasks);
  setProfileTasks(profileFor(state)?.tasks);
  setProfileExtras(profileFor(state)?.extrasOn);
  // Altes Format (nur ein Tag) übernehmen
  if (state.day) {
    state.history[state.day.date] = state.day.points;
    delete state.day;
  }
  const cutoff = Date.now() - KEEP_ENTRIES_DAYS * 864e5;
  state.entries = state.entries.filter((e) => e.t >= cutoff);
  return state;
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Speichern nicht möglich (z. B. privater Modus) – App läuft trotzdem
  }
}

// Punkte eines Tages pro Kategorie (Standard: heute)
export function dayPoints(state, key = dayKey()) {
  return { ...emptyDay(), ...state.history[key] };
}

// Summe aller Punkte von heute
export function todayPoints(state) {
  return Object.values(dayPoints(state)).reduce((a, b) => a + b, 0);
}

// Punkte der letzten `days` Tage (inkl. heute) pro Kategorie
export function recentPoints(state, days = 30) {
  const sum = emptyDay();
  const d = new Date();
  for (let i = 0; i < days; i++) {
    const p = state.history[dayKey(d)];
    if (p) for (const c of categories) sum[c.id] += p[c.id] || 0;
    d.setDate(d.getDate() - 1);
  }
  return sum;
}

// Alle Punkte seit Beginn pro Kategorie
export function allTimePoints(state) {
  const sum = emptyDay();
  for (const p of Object.values(state.history)) {
    for (const c of categories) sum[c.id] += p[c.id] || 0;
  }
  return sum;
}

function changePoints(state, key, cat, delta) {
  const day = dayPoints(state, key);
  day[cat] = Math.max(0, day[cat] + delta);
  state.history[key] = day;
  state.totalPoints = Math.max(0, state.totalPoints + delta);
}

// Erledigte Quest eintragen: { task, cat, label, points }
// Tokens: höchstens 300 pro Tag aus Quests/Angeboten/Spielen (Punkte fürs Level bleiben unbegrenzt).
// Große Quests (Main-Quest-Etappen, persönliche Einmal-Quests) zählen nicht mit.
export const TOKEN_DAY_CAP = 300;
const uncapped = (task) => /^(main:|quest:|kora-gift|tt:ms:|tt:imp:|ttm:prov:)/.test(task || '');
export function tokensToday(state) {
  let n = 0;
  const today = dayKey();
  for (const e of state.entries) if (e.day === today && !uncapped(e.task)) n += e.tok ?? e.points;
  return Math.max(0, n);
}

export function addEntry(state, entry) {
  const e = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    t: Date.now(),
    day: dayKey(),
    ...entry,
  };
  e.tok = uncapped(e.task) ? e.points : Math.max(0, Math.min(e.points, TOKEN_DAY_CAP - tokensToday(state)));
  state.entries.push(e);
  if (e.task) state.taskCount = { ...(state.taskCount || {}), [e.task]: ((state.taskCount || {})[e.task] || 0) + 1 };
  changePoints(state, e.day, e.cat, e.points);
  state.tokens = (state.tokens || 0) + e.tok;
  saveState(state);
  return e;
}

// Eintrag rückgängig machen
export function removeEntry(state, id) {
  const i = state.entries.findIndex((e) => e.id === id);
  if (i < 0) return;
  const [e] = state.entries.splice(i, 1);
  if (e.task && state.taskCount?.[e.task]) state.taskCount[e.task]--;
  changePoints(state, e.day, e.cat, -e.points);
  state.tokens = Math.max(0, (state.tokens || 0) - (e.tok ?? e.points));
  // Daily Offer zurückgenommen → wieder "angenommen"
  if (e.task?.startsWith('offer:') && state.offers?.day === e.day) {
    const item = state.offers.items.find((it) => `offer:${it.id}` === e.task);
    if (item) item.status = 'accepted';
  }
  // Einmal-Quest / Main-Quest-Etappe zurückgenommen
  if (e.task?.startsWith('quest:')) delete state.questDone[e.task.slice(6)];
  if (e.task?.startsWith('main:')) {
    const [, mid, step] = e.task.split(':');
    state.mainDone[mid] = Math.min(state.mainDone[mid] || 0, Number(step));
  }
  // 🚭 Detox / 🏋️‍♀️ Gym: e.undo = Pfad im Spielstand, der wieder gelöscht wird
  if (Array.isArray(e.undo)) {
    let o = state;
    for (const k of e.undo.slice(0, -1)) o = o?.[k];
    if (o && typeof o === 'object') delete o[e.undo.at(-1)];
  }
  // 📱 TikTok-Main-Quest (tiktok.js)
  const [kind, sub, tid] = String(e.task || '').split(':');
  if (kind === 'tt' && state.tt) {
    if (sub === 'ms') delete state.tt.paid?.[tid];
    if (sub === 'imp' && state.tt.imp) {
      delete state.tt.imp.done?.[tid];
      if (state.tt.imp.day === e.day) state.tt.imp.day = '';
    }
  }
  if (kind === 'ttm' && state.ttm) {
    if (sub === 'prov') delete state.ttm.prov?.[tid];
    if (sub === 'job' && state.ttm.imp) {
      delete state.ttm.imp.done?.[tid];
      if (state.ttm.imp.day === e.day) state.ttm.imp.day = '';
      state.ttm.jobs = Math.max(0, (state.ttm.jobs || 0) - 1);
    }
  }
  saveState(state);
}

export function entriesToday(state) {
  const key = dayKey();
  return state.entries.filter((e) => e.day === key);
}

// ---------- Datensicherung ----------

export function exportData() {
  return JSON.stringify({ app: 'kora', version: 1, exportedAt: new Date().toISOString(), state: loadState() }, null, 2);
}

// Gibt den geladenen Zustand zurück oder wirft einen Fehler mit verständlicher Meldung
export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Die Datei ist keine gültige Sicherung.');
  }
  const s = data?.state;
  if (data?.app !== 'kora' || !s || typeof s.totalPoints !== 'number' || typeof s.history !== 'object') {
    throw new Error('Das ist keine Kora-Sicherung.');
  }
  return s;
}

export function restoreState(state) {
  saveState(state);
}

// Browser bitten, die Daten nicht automatisch aufzuräumen
export function requestPersistentStorage() {
  try {
    navigator.storage?.persist?.();
  } catch {
    // nicht unterstützt – egal
  }
}

// ---------- Journal-Entwurf (damit nichts verloren geht) ----------

export function loadDraft() {
  try {
    return localStorage.getItem(DRAFT_KEY) || '';
  } catch {
    return '';
  }
}

export function saveDraft(text) {
  try {
    localStorage.setItem(DRAFT_KEY, text);
  } catch {
    // egal
  }
}

// ---------- Timer ----------

export function timerRemaining(timer) {
  return Math.max(0, timer.start + timer.minutes * 60000 - Date.now());
}

export function formatMs(ms) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
