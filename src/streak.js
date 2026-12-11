// Serie (Tage in Folge mit Punkten) + Serie retten mit Tokens
//
// Balancing: Retten kostet 30 + 5 pro Serientag (max. 150 🪙), also etwa 1–2 Kapseln.
// Nur der gestrige Tag kann gerettet werden, höchstens einmal pro 7 Tage,
// und erst ab einer Serie von 3 Tagen (sonst lohnt es sich nicht).
import { dayKey } from './store.js';
import { esc } from './util.js';

export const RESCUE_MIN = 3;
export const RESCUE_EVERY = 7;
export const rescueCost = (n) => Math.min(150, 30 + 5 * n);

const shift = (d, days) => {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
};

export function activeDay(state, key) {
  return Object.values(state.history?.[key] || {}).some((v) => v > 0) || (state.savedDays || []).includes(key);
}

// Serie, die an Tag `end` endet (inklusive)
function runEndingAt(state, end) {
  let d = new Date(end);
  let n = 0;
  while (activeDay(state, dayKey(d)) && n < 3650) {
    n++;
    d = shift(d, -1);
  }
  return n;
}

export function streakOf(state) {
  const today = new Date();
  // heute noch nichts → Serie zählt bis gestern
  return runEndingAt(state, activeDay(state, dayKey(today)) ? today : shift(today, -1));
}

// Kann gestern gerettet werden? → { day, lost, cost } oder null
export function rescueOffer(state) {
  const today = new Date();
  const y = dayKey(shift(today, -1));
  if (activeDay(state, y)) return null;
  const lost = runEndingAt(state, shift(today, -2));
  if (lost < RESCUE_MIN) return null;
  const last = (state.savedDays || []).slice().sort().pop();
  if (last && last > dayKey(shift(today, -RESCUE_EVERY))) return null;
  if (state.rescueDismissed === y) return null;
  return { day: y, lost, cost: rescueCost(lost) };
}

export function rescueCard(state) {
  const o = rescueOffer(state);
  if (!o) return '';
  const poor = (state.tokens || 0) < o.cost;
  return `
    <section class="rescue-card">
      <div class="rescue-flame">🔥</div>
      <div class="rescue-body">
        <strong>Deine Serie von ${o.lost} Tagen ist gestern gerissen!</strong>
        <p>Rette sie für ${o.cost} 🪙 – das geht einmal pro Woche.${poor ? ` Dir fehlen noch ${o.cost - (state.tokens || 0)} 🪙.` : ''}</p>
        <div class="rescue-btns">
          <button class="set-btn" data-action="streak-rescue" ${poor ? 'disabled' : ''}>Retten · ${o.cost} 🪙</button>
          <button class="set-btn is-quiet" data-action="streak-skip">Lass gut sein</button>
        </div>
      </div>
    </section>`;
}

// gibt eine Toast-Nachricht zurück (oder '' wenn nichts passiert ist)
export function streakAction(action, state) {
  const o = rescueOffer(state);
  if (!o) return '';
  if (action === 'streak-skip') {
    state.rescueDismissed = o.day;
    return 'Okay – neue Serie, neues Glück 💪';
  }
  if (action === 'streak-rescue' && (state.tokens || 0) >= o.cost) {
    state.tokens -= o.cost;
    state.savedDays = [...(state.savedDays || []), o.day].slice(-20);
    return `<strong>🔥 Gerettet!</strong> Deine Serie lebt: ${esc(String(streakOf(state)))} Tage`;
  }
  return '';
}
