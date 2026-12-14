import { ringClass } from './shop.js';
// Der große Punkte-Kreis. Er füllt sich mit den Farben der Kategorien,
// je nachdem, wo heute die Punkte gesammelt wurden.
import { categories } from './categories.js';
import { todayPoints, dayPoints } from './store.js';

const SIZE = 240;
const STROKE = 18;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R; // Umfang

export function renderRing(state) {
  const goal = state.dailyGoal;
  const points = todayPoints(state);
  const done = points >= goal;

  const today = dayPoints(state);

  // Farbige Teilstücke, zusammen maximal ein voller Kreis
  let offset = 0;
  let segments = '';
  for (const c of categories) {
    const p = today[c.id];
    if (!p || offset >= C) continue;
    const len = Math.min((p / goal) * C, C - offset);
    segments += `<circle class="ring-seg" cx="${SIZE / 2}" cy="${SIZE / 2}" r="${R}"
      stroke="${c.color}" stroke-width="${STROKE}"
      stroke-dasharray="${len} ${C}" stroke-dashoffset="${-offset}" />`;
    offset += len;
  }

  return `
    <section class="ring-wrap ${ringClass(state)} ${done ? 'is-done' : ''}">
      <div class="ring">
        <svg viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true">
          <circle class="ring-track" cx="${SIZE / 2}" cy="${SIZE / 2}" r="${R}" stroke-width="${STROKE}" />
          <g transform="rotate(-90 ${SIZE / 2} ${SIZE / 2})">${segments}</g>
        </svg>
        <div class="ring-center">
          <span class="ring-label">Punkte</span>
          <span class="ring-value">${points}</span>
          <span class="ring-goal">${done ? 'Tagesziel geschafft!' : `von ${goal} heute`}</span>
        </div>
      </div>
      <div class="total">Gesamt <strong>${state.totalPoints.toLocaleString('de-DE')}</strong></div>
    </section>
  `;
}
