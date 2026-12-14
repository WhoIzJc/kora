// Rang- & Profil-Karte: Level und Stats (alle Punkte, für immer),
// Rang (nur letzte 30 Tage) und die Rangliste.
import { activeCategories } from './categories.js';
import { levelInfo } from './level.js';
import { RANKS, RANK_DAYS, rankInfo } from './rank.js';
import { recentPoints, allTimePoints } from './store.js';
import { esc } from './util.js';

// Stat 0–100 pro Kategorie aus allen jemals gesammelten Punkten.
// Die Kurve sorgt dafür, dass es am Anfang schneller wächst und nach oben hin
// immer zäher wird – Stat 100 gibt es erst bei statMax (≈ 2–3 Jahre).
//   10 % von statMax → Stat 25,  25 % → Stat 44,  50 % → Stat 66,  100 % → Stat 100
const STAT_CURVE = 0.6;
export function statValue(points, max) {
  return Math.floor(100 * Math.min(points / max, 1) ** STAT_CURVE);
}

const fmt = (n) => n.toLocaleString('de-DE');

export function radar(values) {
  const cx = 150;
  const cy = 148;
  const r = 104;
  const n = values.length;
  const pt = (i, f) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * f];
  };
  const poly = (f) => values.map((_, i) => pt(i, f).join(',')).join(' ');

  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => `<polygon class="radar-grid" points="${poly(f)}" />`)
    .join('');
  const axes = values
    .map((_, i) => {
      const [x, y] = pt(i, 1);
      return `<line class="radar-grid" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" />`;
    })
    .join('');

  const share = values.map((v) => v.value / 100);
  const shape = share.map((f, i) => pt(i, f).join(',')).join(' ');
  const dots = share
    .map((f, i) => {
      const [x, y] = pt(i, f);
      return `<circle class="radar-dot" cx="${x}" cy="${y}" r="5" fill="${values[i].color}" />`;
    })
    .join('');

  const labels = values
    .map((v, i) => {
      const [x, y] = pt(i, 1.25);
      return `
        <text class="radar-label" x="${x}" y="${y}" text-anchor="middle">${v.label}</text>
        <text class="radar-sub" x="${x}" y="${y + 18}" text-anchor="middle" fill="${v.color}">${v.value}</text>`;
    })
    .join('');

  return `
    <svg class="radar" viewBox="0 0 300 270" role="img" aria-label="Stats pro Kategorie, 0 bis 100">
      ${grid}${axes}
      <polygon class="radar-shape" points="${shape}" />
      ${dots}${labels}
    </svg>`;
}

export function shield(rank) {
  return `
    <svg class="shield" viewBox="0 0 48 52" aria-hidden="true" style="--rank:${rank.color}">
      <path d="M24 2 L44 9 V24 C44 37 35 46 24 50 C13 46 4 37 4 24 V9 Z" />
      <text x="24" y="31" text-anchor="middle">${rank.id}</text>
    </svg>`;
}

function bars(index, color) {
  return `<span class="bars" aria-hidden="true">${RANKS.map(
    (_, i) => `<i style="height:${8 + i * 3}px;${i <= index ? `background:${color}` : ''}"></i>`
  ).join('')}</span>`;
}

function ladder(currentIndex) {
  return [...RANKS]
    .map((r, i) => ({ r, i }))
    .reverse()
    .map(
      ({ r, i }) => `
      <li class="ladder-row ${i === currentIndex ? 'is-current' : ''}" style="--rank:${r.color}">
        <span class="ladder-badge">${r.id}</span>
        <span class="ladder-text">
          <strong>${r.name}</strong>
          <small>${r.min === 0 ? 'Start' : `ab ${fmt(r.min)} P in ${RANK_DAYS} Tagen`}</small>
        </span>
        ${bars(i, r.color)}
      </li>`
    )
    .join('');
}

export function renderProfile(state) {
  const lvl = levelInfo(state.totalPoints);
  const recent = recentPoints(state, RANK_DAYS);
  const recentTotal = Object.values(recent).reduce((a, b) => a + b, 0);
  const { rank, index, next, missing } = rankInfo(recentTotal);
  const pct = lvl.isMax ? 100 : (lvl.xpIntoLevel / lvl.xpNeeded) * 100;

  const allTime = allTimePoints(state);
  const values = activeCategories(state).map((c) => ({
    label: c.short,
    color: c.color,
    value: statValue(allTime[c.id], c.statMax),
  }));

  return `
    <section class="profile" style="--rank:${rank.color}">
      <div class="profile-head">
        <div>
          <span class="eyebrow">${state.name ? esc(state.name) : 'Spielerprofil'}</span>
          <h3 class="profile-level">Level ${lvl.level}</h3>
          <span class="profile-rank">Rang ${rank.id} · ${rank.name}</span>
        </div>
        ${shield(rank)}
      </div>

      <div class="xp-bar"><span style="width:${pct}%"></span></div>
      <p class="xp-text">${
        lvl.isMax
          ? 'Maximales Level erreicht'
          : `${fmt(lvl.xpIntoLevel)} / ${fmt(lvl.xpNeeded)} XP bis Level ${lvl.level + 1}`
      }</p>

      <hr />

      <div class="profile-sub">
        <span>Stats</span>
        <span>max. 100</span>
      </div>
      ${radar(values)}

      <hr />

      <div class="profile-sub">
        <span>Rang · letzte ${RANK_DAYS} Tage</span>
        <strong>${fmt(recentTotal)} P</strong>
      </div>
      <p class="rank-next">${
        next
          ? `Noch <strong>${fmt(missing)} P</strong> bis Rang ${next.id} · ${next.name}`
          : 'Höchster Rang erreicht'
      }</p>

      <details class="ladder">
        <summary>Alle Ränge</summary>
        <ul>${ladder(index)}</ul>
      </details>
    </section>`;
}
