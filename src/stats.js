// 📊 Statistik – alles, was du mit Kora geschafft hast (Seite #/statistik, erreichbar übers Profil).
// Alles wird nur aus deinen eigenen Daten auf dem Handy berechnet – nichts geht ins Netz.
import { dayKey, allTimePoints } from './store.js';
import { categories } from './categories.js';
import { taskById } from './tasks.js';
import { levelInfo } from './level.js';
import { activeDay } from './streak.js';
import { esc } from './util.js';
import { CHATS } from './content-chats.js';
import { STORIES } from './content-fun.js';
import { SECRETS } from './secrets.js';
import { ACHIEVEMENTS, visibleFor } from './achievements.js';

export const fmt = (n) => Math.round(n).toLocaleString('de-DE');
export const dayTotal = (state, key) => Object.values(state.history?.[key] || {}).reduce((a, b) => a + (b > 0 ? b : 0), 0);
export const shiftDay = (key, n) => {
  const d = new Date(key + 'T12:00');
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
// Alle Tage von from bis to (inklusive, JJJJ-MM-TT)
export function daysBetween(from, to) {
  const out = [];
  for (let k = from; k <= to && out.length < 4000; k = shiftDay(k, 1)) out.push(k);
  return out;
}
export const longDate = (key, opts = { day: 'numeric', month: 'long' }) => new Date(key + 'T12:00').toLocaleDateString('de-DE', opts);
export const WEEKDAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
export const weekdayIdx = (key) => (new Date(key + 'T12:00').getDay() + 6) % 7; // 0 = Montag

// Erster Tag mit Punkten (oder heute)
export function firstDay(state) {
  const keys = Object.keys(state.history || {}).filter((k) => dayTotal(state, k) > 0).sort();
  return keys[0] || dayKey();
}

// Längste Serie + aktuelle Serie innerhalb einer Liste von Tagen
export function streaksIn(state, days) {
  let best = 0;
  let run = 0;
  for (const k of days) {
    run = activeDay(state, k) ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return { best, current: run };
}

// Wie heißt eine Quest (auch Spiele, Daily Offers, Main Quests …)?
const GAME_NAMES = { berries: '🍓 Beerenjagd', memory: '🃏 Quokka-Memory', hopper: '🦘 Hüpfrennen', gulls: '🐦 Möwen-Alarm', space: '🚀 Kora im All', stack: '🥞 Pfannkuchen-Turm' };
export function taskLabel(key) {
  if (key.startsWith('game:')) return GAME_NAMES[key.slice(5)] || '🎮 Spiele';
  if (key.startsWith('offer:')) return '🎁 Daily Offers';
  if (key.startsWith('quest:')) return '📜 Einmal-Quests';
  if (key.startsWith('main:')) return '⭐ Main-Quest-Etappen';
  if (key === 'atem') return '🧘 Durchatmen mit Kora';
  const t = taskById(key);
  return t ? `${t.icon} ${t.name}` : null;
}
// Häufigste Quests aus einer { quest: Anzahl }-Liste (Gruppen wie Daily Offers zusammengefasst)
export function topTasks(counts, n = 5) {
  const by = new Map();
  for (const [k, v] of Object.entries(counts || {})) {
    const label = taskLabel(k);
    if (!label || !(v > 0)) continue;
    by.set(label, (by.get(label) || 0) + v);
  }
  return [...by.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

export const MOODS = [
  { id: 'super', icon: '😄', name: 'Super' },
  { id: 'okay', icon: '🙂', name: 'Ganz okay' },
  { id: 'muede', icon: '😴', name: 'Müde' },
  { id: 'schlecht', icon: '😔', name: 'Nicht so gut' },
];

// ---------------------------------------------------------------- Bausteine
const tile = (value, label, sub = '') => `<div class="st-tile"><strong>${value}</strong><span>${label}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;

// Kalender der letzten 12 Wochen (Spalten = Wochen, Zeilen = Mo–So)
function heatmap(state) {
  const today = dayKey();
  const goal = state.dailyGoal || 100;
  const start = shiftDay(today, -weekdayIdx(today) - 7 * 11);
  const cols = [];
  for (let w = 0; w < 12; w++) {
    const cells = [];
    for (let d = 0; d < 7; d++) {
      const k = shiftDay(start, w * 7 + d);
      if (k > today) {
        cells.push('<i class="is-future"></i>');
        continue;
      }
      const p = dayTotal(state, k);
      const l = p <= 0 ? (activeDay(state, k) ? 1 : 0) : p < goal * 0.25 ? 1 : p < goal * 0.6 ? 2 : p < goal ? 3 : 4;
      cells.push(`<i data-l="${l}"${k === today ? ' class="is-today"' : ''} title="${longDate(k)}: ${fmt(p)} P"></i>`);
    }
    cols.push(`<div class="st-heat-col">${cells.join('')}</div>`);
  }
  return `
    <div class="st-heat">
      <div class="st-heat-days"><span>Mo</span><span></span><span>Mi</span><span></span><span>Fr</span><span></span><span>So</span></div>
      ${cols.join('')}
    </div>
    <div class="st-heat-legend"><span>weniger</span><i data-l="0"></i><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="4"></i><span>Ziel geschafft</span></div>`;
}

// Ø Punkte je Wochentag (seit dem ersten Tag)
function weekdayChart(state) {
  const days = daysBetween(firstDay(state), dayKey());
  const sum = Array(7).fill(0);
  const n = Array(7).fill(0);
  for (const k of days) {
    const i = weekdayIdx(k);
    sum[i] += dayTotal(state, k);
    n[i]++;
  }
  const avg = sum.map((s, i) => (n[i] ? s / n[i] : 0));
  const max = Math.max(1, ...avg);
  const best = avg.indexOf(Math.max(...avg));
  return {
    best: avg[best] > 0 ? WEEKDAYS[best] : null,
    html: `<div class="st-week">${avg
      .map(
        (a, i) => `<div class="st-week-col${i === best && a > 0 ? ' is-best' : ''}">
          <small>${a > 0 ? fmt(a) : ''}</small>
          <div class="st-week-bar"><i style="height:${Math.max(3, (a / max) * 100)}%"></i></div>
          <span>${WEEKDAYS[i].slice(0, 2)}</span>
        </div>`
      )
      .join('')}</div>`,
  };
}

function categoryBars(state) {
  const all = allTimePoints(state);
  const total = Math.max(1, Object.values(all).reduce((a, b) => a + b, 0));
  const max = Math.max(1, ...Object.values(all));
  return `<div class="st-cats">${categories
    .map(
      (c) => `<div class="st-cat">
        <span class="st-cat-name">${c.icon} ${c.short}</span>
        <span class="st-cat-bar"><i style="width:${((all[c.id] || 0) / max) * 100}%;background:${c.color}"></i></span>
        <span class="st-cat-val">${fmt(all[c.id] || 0)}<small>${Math.round(((all[c.id] || 0) / total) * 100)} %</small></span>
      </div>`
    )
    .join('')}</div>`;
}

function moodBars(state) {
  const days = daysBetween(shiftDay(dayKey(), -29), dayKey());
  const counts = Object.fromEntries(MOODS.map((m) => [m.id, 0]));
  for (const k of days) if (counts[state.moodLog?.[k]] != null) counts[state.moodLog[k]]++;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (!total) return '<p class="st-empty">Erzähl mir öfter, wie’s dir geht – dann siehst du hier deine Stimmung der letzten 30 Tage 💛</p>';
  return `<div class="st-moods">${MOODS.map(
    (m) => `<div class="st-mood"><span>${m.icon}</span><span class="st-cat-bar"><i style="width:${(counts[m.id] / total) * 100}%"></i></span><small>${counts[m.id]}×</small></div>`
  ).join('')}</div>`;
}

// ---------------------------------------------------------------- Seite
export function statsView(state) {
  const today = dayKey();
  const first = firstDay(state);
  const days = daysBetween(first, today);
  const active = days.filter((k) => activeDay(state, k)).length;
  const goalDays = days.filter((k) => dayTotal(state, k) >= (state.dailyGoal || 100)).length;
  const { best, current } = streaksIn(state, days);
  let bestDay = null;
  for (const k of days) {
    const p = dayTotal(state, k);
    if (p > 0 && (!bestDay || p > bestDay.p)) bestDay = { k, p };
  }
  const totalTasks = Object.values(state.taskCount || {}).reduce((a, b) => a + (b > 0 ? b : 0), 0);
  const avg = active ? state.totalPoints / active : 0;
  const wk = weekdayChart(state);
  const tops = topTasks(state.taskCount);
  const caps = Object.values(state.capsules || {}).filter((n) => n > 0).length;
  const achv = ACHIEVEMENTS.filter((a) => visibleFor(state, a));
  const achvDone = achv.filter((a) => state.achv?.[a.id]).length;
  const games = [
    ['berries', '🍓 Beerenjagd', 'Punkte'],
    ['memory', '🃏 Memory', 'Züge'],
    ['hopper', '🦘 Hüpfrennen', 'Sprünge'],
    ['gulls', '🐦 Möwen-Alarm', 'Möwen'],
    ['stack', '🥞 Pfannkuchen-Turm', 'Pfannkuchen'],
    ['space', '🚀 Kora im All', 'Punkte'],
  ].filter(([id]) => state.gameBests?.[id] != null || (id === 'berries' && state.gameBest != null));
  // Jahresrückblick: ab Dezember fürs laufende Jahr, sonst fürs letzte (wenn es da schon Kora gab)
  const year = new Date().getMonth() === 11 ? new Date().getFullYear() : new Date().getFullYear() - 1;
  const hasYear = first <= `${year}-12-31`;

  return `
    <div class="tab-page st-page">
      <header class="tab-head">
        <a class="st-back" href="#/profil">‹ Profil</a>
        <h1 class="page-title">Statistik</h1>
        <span class="tab-sub">Seit ${longDate(first, { day: 'numeric', month: 'long', year: 'numeric' })} mit Kora · ${days.length} ${days.length === 1 ? 'Tag' : 'Tage'}</span>
      </header>

      <div class="st-recaps">
        <button class="st-recap" data-action="recap-open" data-kind="week" data-offset="0">📽️<span>Diese Woche</span></button>
        <button class="st-recap" data-action="recap-open" data-kind="week" data-offset="-1">⏪<span>Letzte Woche</span></button>
        ${hasYear ? `<button class="st-recap is-year" data-action="recap-open" data-kind="year" data-year="${year}">🎆<span>Dein Jahr ${year}</span></button>` : ''}
      </div>

      <div class="st-grid">
        ${tile(fmt(state.totalPoints), 'Punkte gesamt', `Level ${levelInfo(state.totalPoints).level}`)}
        ${tile(fmt(active), 'aktive Tage', `${goalDays}× Tagesziel geschafft`)}
        ${tile(`🔥 ${best}`, 'längste Serie', current ? `gerade: ${current} ${current === 1 ? 'Tag' : 'Tage'}` : 'gerade keine Serie')}
        ${tile(fmt(avg), 'Ø Punkte', 'pro aktivem Tag')}
        ${tile(bestDay ? fmt(bestDay.p) : '–', 'bester Tag', bestDay ? longDate(bestDay.k) : 'kommt noch!')}
        ${tile(fmt(totalTasks), 'Quests erledigt', 'insgesamt')}
      </div>

      <h2 class="section-title section-gap">Die letzten 12 Wochen</h2>
      <section class="set-card st-card">${heatmap(state)}</section>

      <h2 class="section-title section-gap">Deine Wochentage</h2>
      <section class="set-card st-card">
        ${wk.html}
        <p class="st-note">${wk.best ? `Dein stärkster Tag: <strong>${wk.best}</strong> 💪` : 'Sammel ein paar Tage Punkte, dann zeig ich dir deinen stärksten Wochentag.'}</p>
      </section>

      <h2 class="section-title section-gap">Kategorien (für immer)</h2>
      <section class="set-card st-card">${categoryBars(state)}</section>

      ${
        tops.length
          ? `<h2 class="section-title section-gap">Deine Lieblings-Quests</h2>
        <section class="set-card st-card"><ol class="st-top">${tops
          .map(([label, n], i) => `<li><span class="st-top-rank">${['🥇', '🥈', '🥉', '4.', '5.'][i]}</span><span>${esc(label)}</span><strong>${n}×</strong></li>`)
          .join('')}</ol></section>`
          : ''
      }

      <h2 class="section-title section-gap">Stimmung (30 Tage)</h2>
      <section class="set-card st-card">${moodBars(state)}</section>

      <h2 class="section-title section-gap">Sammeln & Spielen</h2>
      <div class="st-grid">
        ${tile(state.journal.length, 'Journal-Einträge')}
        ${tile((state.photoDays || []).length, 'Tagesfotos')}
        ${tile(caps, 'verschiedene Kapseln')}
        ${tile(`${achvDone}/${achv.length}`, 'Erfolge')}
        ${tile(`${(state.secrets || []).filter((x) => SECRETS.includes(x)).length}/${SECRETS.length}`, 'Geheimnisse')}
        ${tile(fmt(state.tokens || 0), 'Tokens 🪙', 'gerade')}
      </div>
      ${
        games.length
          ? `<section class="set-card st-card"><h3 class="st-h3">🏆 Spiele-Rekorde</h3><ul class="st-list">${games
              .map(([id, name, unit]) => `<li><span>${name}</span><strong>${fmt(state.gameBests?.[id] ?? state.gameBest)} ${unit}</strong></li>`)
              .join('')}</ul></section>`
          : ''
      }

      <h2 class="section-title section-gap">Du & Kora</h2>
      <section class="set-card st-card">
        <ul class="st-list">
          <li><span>💬 Gespräche gehört</span><strong>${(state.chatsSeen || []).length} / ${CHATS.length}</strong></li>
          <li><span>❓ Fragen des Tages</span><strong>${Object.keys(state.qotd || {}).length}</strong></li>
          <li><span>🌙 Geschichten gehört</span><strong>${(state.storiesHeard || []).length} / ${STORIES.length}</strong></li>
          <li><span>🥠 Glückskekse geknackt</span><strong>${state.fortunes || 0}</strong></li>
          <li><span>🤔 Würdest-du-eher beantwortet</span><strong>${state.wyrCount || 0}</strong></li>
          <li><span>🧘 Mal durchgeatmet</span><strong>${state.breaths || 0}</strong></li>
          <li><span>💌 Nachrichten überbracht</span><strong>${state.relaySent || 0}</strong></li>
        </ul>
      </section>
      <p class="st-foot">Alles hier wird nur auf deinem Handy berechnet 🔒</p>
    </div>`;
}
