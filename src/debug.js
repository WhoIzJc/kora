// Geheimes Debug-Menü – nur für Jesse.
// Öffnen: Profil → Einstellungen → 5× schnell auf „Interessen“ tippen.
// "Imitieren" legt Jesses echte Daten beiseite und lädt ein Test-Profil einer anderen Person,
// das schon eine Weile existiert. "Zurück zu Jesse" stellt alles exakt wieder her.
import { PROFILES, presetAvatar } from './profiles.js';
import { dayKey } from './store.js';
import { esc } from './util.js';

const STATE_KEY = 'level-notizen-v1';
const REAL_KEY = 'kora-debug-real';
const TAPS_NEEDED = 5;
const TAP_WINDOW = 3000;

// Test-Profile: bei allen gleich
const FAKE_DAYS = 30;
const FAKE_DAY = { sport: 30, struktur: 25, leben: 35, soziales: 20 };
const FAKE_TOKENS = 500;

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
  return realName(state).trim().toLowerCase() === 'jesse';
}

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
  for (let i = 1; i <= FAKE_DAYS; i++) {
    d.setDate(d.getDate() - 1);
    history[dayKey(d)] = { ...FAKE_DAY };
  }
  const perDay = Object.values(FAKE_DAY).reduce((a, b) => a + b, 0);
  return {
    name: cap(name),
    totalPoints: perDay * FAKE_DAYS,
    tokens: FAKE_TOKENS,
    dailyGoal: 100,
    history,
    interests: [...(p?.interests || [])],
    socialMedia: p?.socialMedia ?? false,
    koraMet: true,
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
      <button data-action="debug-stop">Zurück zu Jesse</button>
    </div>`;
}

export function debugView(state) {
  const people = Object.keys(PROFILES)
    .filter((n) => n !== 'jesse')
    .map(
      (n) => `
      <button class="debug-person ${state.name.toLowerCase() === n ? 'is-on' : ''}" data-action="debug-as" data-name="${n}">
        <img src="${presetAvatar(n)}" alt="" />
        <span>${cap(n)}</span>
      </button>`
    )
    .join('');
  return `
    <div class="tab-page settings">
      <a class="back" href="#/einstellungen">‹ Einstellungen</a>
      <h1 class="page-title">🛠️ Debug</h1>
      ${
        isImitating()
          ? '<p class="debug-warn admin-link">👑 Die Admin-Seite gibt’s nur als du selbst – erst unten auf „↩ Zurück zu Jesse“ tippen.</p>'
          : '<a class="set-btn admin-link" href="#/admin">👑 Admin – Kora Nachrichten &amp; Punkte verschicken lassen</a>'
      }
      <section class="set-card">
        <h3>Profil imitieren</h3>
        <p>Test-Profil mit ${FAKE_DAYS} Tagen Verlauf und ${FAKE_TOKENS} Tokens. Deine echten Daten bleiben sicher beiseitegelegt.</p>
        <div class="debug-people">${people}</div>
        ${isImitating() ? '<button class="set-btn debug-back" data-action="debug-stop">↩ Zurück zu Jesse</button>' : ''}
      </section>
      <section class="set-card">
        <h3>Werkzeuge</h3>
        <div class="set-chips">
          <button class="set-btn is-quiet" data-action="debug-intro">👋 Begrüßung nochmal</button>
          <button class="set-btn is-quiet" data-action="debug-tokens">🪙 +500 Tokens</button>
        </div>
        ${isImitating() ? '' : '<p class="debug-warn">Werkzeuge wirken auf das gerade aktive Profil – also gerade auf deine echten Daten.</p>'}
      </section>
    </div>`;
}
