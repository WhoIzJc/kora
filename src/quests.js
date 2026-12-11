// Kategorie-Seite mit den Quests
import { categories } from './categories.js';
import { allTasks, taskById, timerPoints, taskFull, variantState } from './tasks.js';
import { entriesToday, dayPoints, timerRemaining, formatMs, loadDraft } from './store.js';
import { koraBubble, koraTips } from './kora.js';
import { esc } from './util.js';

// Auswahl an Icons für eigene Quests
const ICONS = ['⭐', '💪', '🏃', '🚴', '🧘', '🏊', '📚', '🧠', '💧', '🥗', '😴', '🧺', '🧽', '🪴', '🛒', '📞', '✍️', '🎯'];
const POINT_CHOICES = [5, 10, 15, 20, 30];
const LIMIT_CHOICES = [1, 2, 3, 5];

const timeOf = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

const RING_R = 52;
const RING_C = 2 * Math.PI * RING_R;

function timerBlock(task, timer) {
  const pts = timerPoints(task, timer.minutes);
  const total = timer.minutes * 60000;
  const rest = timerRemaining(timer);
  if (rest > 0) {
    return `
      <div class="timer-run">
        <div class="timer-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle class="timer-track" cx="60" cy="60" r="${RING_R}" />
            <circle class="timer-progress" cx="60" cy="60" r="${RING_R}"
              stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C * (1 - rest / total)}"
              data-ring="${total}" data-c="${RING_C}" />
          </svg>
          <span class="timer-time" data-timer>${formatMs(rest)}</span>
        </div>
        <div class="timer-side">
          <span class="timer-info">${timer.minutes} min Timer</span>
          <span class="timer-reward">+${pts} P</span>
          <span class="timer-hint">gibt es, wenn der Timer abläuft</span>
          <button class="link-btn" data-action="timer-cancel">Abbrechen</button>
        </div>
      </div>`;
  }
  return `<button class="claim" data-action="timer-claim">🎉 Zeit um! +${pts} P abholen</button>`;
}

function timerPicker(task) {
  const chips = task.timer.minutes
    .map(
      (m) => `
      <button class="tchip" data-action="timer-start" data-task="${task.id}" data-min="${m}">
        <strong>${m}</strong> min <span>+${timerPoints(task, m)}</span>
      </button>`
    )
    .join('');
  return `
    <details class="timer-pick">
      <summary><span>⏱</span> Mit Timer – Punkte nach Zeit</summary>
      <div class="tchips">${chips}</div>
    </details>`;
}

function limitOf(task) {
  return task.daily ? 1 : task.limit ?? Infinity;
}

function statusBadge(task, count, full) {
  if (full) return '<span class="q-check" aria-label="Erledigt">✓</span>';
  const limit = limitOf(task);
  if (Number.isFinite(limit) && limit > 1) {
    const pips = Array.from({ length: limit }, (_, i) => `<i class="${i < count ? 'on' : ''}"></i>`).join('');
    return `<span class="pips" aria-label="${count} von ${limit}">${pips}</span>`;
  }
  return count ? `<span class="count">${count}×</span>` : '';
}

function taskCard(state, task, today) {
  const count = today.filter((e) => e.task === task.id).length;
  const full = taskFull(task, today);
  const timer = state.timer;
  const myTimer = timer && timer.taskId === task.id;
  const pointsToday = today.filter((e) => e.task === task.id).reduce((a, e) => a + e.points, 0);

  const meta = [task.custom ? 'Eigene Quest' : task.note, task.daily && 'täglich'].filter(Boolean).join(' · ');

  let body = '';
  if (myTimer) {
    body = timerBlock(task, timer);
  } else if (full) {
    body = `<div class="q-done-row">Heute geschafft <strong>+${pointsToday} P</strong></div>`;
  } else {
    const opts = task.variants
      .map((v, i) => {
        const s = variantState(task, i, today);
        const sub = s.reason ? `🔒 ${s.reason}` : v.hint || '';
        return `
        <button class="opt" data-action="complete" data-task="${task.id}" data-variant="${i}" ${s.disabled ? 'disabled' : ''}>
          <span class="opt-text">
            <span class="opt-label">${v.label}</span>
            ${sub ? `<span class="opt-sub">${sub}</span>` : ''}
          </span>
          ${s.disabled ? '' : `<span class="opt-pts">+${s.points}</span>`}
        </button>`;
      })
      .join('');
    body = `<div class="opts ${task.variants.length === 1 ? 'is-single' : ''}">${opts}</div>${
      task.timer && !timer ? timerPicker(task) : ''
    }`;
  }

  return `
    <li class="quest ${full ? 'is-done' : ''} ${myTimer ? 'is-running' : ''}">
      ${questHead(task, meta, statusBadge(task, count, full))}
      ${body}
      ${cardFooter(task, count && !myTimer)}
    </li>`;
}

function questHead(task, meta, badge) {
  return `
    <div class="quest-head">
      <span class="q-icon" aria-hidden="true">${esc(task.icon || '•')}</span>
      <div class="q-title">
        <h3 class="quest-name">${esc(task.name)}</h3>
        ${meta ? `<span class="quest-meta">${esc(meta)}</span>` : ''}
      </div>
      ${badge}
    </div>`;
}

function cardFooter(task, canUndo) {
  const del = task.custom
    ? `<button class="undo-btn del-btn" data-action="custom-delete" data-task="${task.id}">Quest entfernen</button>`
    : '';
  const undo = canUndo
    ? `<button class="undo-btn" data-action="undo-last" data-task="${task.id}">↶ Zurücknehmen</button>`
    : '';
  return del || undo ? `<div class="card-foot">${del}${undo}</div>` : '';
}

// Journaling: Textfeld statt Knöpfen
function journalCard(state, task, today) {
  const count = today.filter((e) => e.task === task.id).length;
  const full = taskFull(task, today);
  const total = state.journal.length;
  const pts = task.variants[0].points;
  return `
    <li class="quest journal-card ${full ? 'is-done' : ''}">
      ${questHead(task, task.note, full ? '<span class="q-check" aria-label="Erledigt">✓</span>' : '')}
      <textarea class="j-input" data-journal-draft rows="4"
        placeholder="Wie geht’s dir heute? Was lief gut, wofür bist du dankbar?">${esc(loadDraft())}</textarea>
      <div class="j-actions">
        <a class="j-link" href="#/journal">📖 Mein Journal${total ? ` (${total})` : ''}</a>
        <button class="opt j-save" data-action="journal-save" data-task="${task.id}">
          <span class="opt-label">Speichern</span>
          ${full ? '' : `<span class="opt-pts">+${pts}</span>`}
        </button>
      </div>
      ${full ? '<p class="j-note">Punkte gab es heute schon – weiterschreiben geht trotzdem.</p>' : ''}
      ${cardFooter(task, count > 0)}
    </li>`;
}

function addForm(category) {
  const radios = (name, values, fmt, checked) =>
    values
      .map(
        (v) => `
        <label class="seg-item">
          <input type="radio" name="${name}" value="${v}" ${v === checked ? 'checked' : ''} />
          <span>${fmt(v)}</span>
        </label>`
      )
      .join('');

  return `
    <details class="add-quest">
      <summary>＋ Eigene Quest hinzufügen</summary>
      <form class="add-form" data-cat="${category.id}">
        <label class="field">
          <span>Name</span>
          <input name="name" maxlength="40" required placeholder="z. B. Plank 1 Minute" autocomplete="off" />
        </label>
        <fieldset>
          <legend>Icon</legend>
          <div class="icon-pick">${radios('icon', ICONS, (v) => v, ICONS[0])}</div>
        </fieldset>
        <fieldset>
          <legend>Punkte</legend>
          <div class="seg">${radios('points', POINT_CHOICES, (v) => `+${v}`, 10)}</div>
        </fieldset>
        <fieldset>
          <legend>Wie oft pro Tag?</legend>
          <div class="seg">${radios('limit', LIMIT_CHOICES, (v) => `${v}×`, 1)}</div>
        </fieldset>
        <button type="submit" class="add-submit">Quest hinzufügen</button>
      </form>
    </details>`;
}

export function categoryView(state, category) {
  const today = entriesToday(state);
  const catTasks = allTasks().filter((t) => t.cat === category.id);
  const list = catTasks
    .map((t) => (t.journal ? journalCard(state, t, today) : taskCard(state, t, today)))
    .join('');

  const touched = catTasks.filter((t) => today.some((e) => e.task === t.id)).length;
  const pts = dayPoints(state)[category.id];
  const share = Math.min(pts / state.dailyGoal, 1) * 100;

  const done = today.filter((e) => e.cat === category.id).sort((a, b) => b.t - a.t);
  const doneList = done.length
    ? `
      <h2 class="section-title section-gap">Heute erledigt</h2>
      <ul class="done-list">
        ${done
          .map(
            (e) => `
          <li>
            <span class="done-icon" aria-hidden="true">${esc(taskById(e.task)?.icon || '•')}</span>
            <span class="done-text">
              <span class="done-label">${esc(e.label)}</span>
              <span class="done-time">${timeOf(e.t)} Uhr</span>
            </span>
            <span class="done-pts">+${e.points}</span>
            <button class="done-remove" data-action="undo" data-entry="${e.id}" aria-label="Entfernen">×</button>
          </li>`
          )
          .join('')}
      </ul>`
    : '';

  return `
    <div class="cat-page" style="--color:${category.color}">
      <header class="cat-hero">
        <a class="back" href="#/">‹ Zurück</a>
        <div class="cat-hero-main">
          <span class="cat-icon" aria-hidden="true">${category.icon}</span>
          <div class="cat-hero-text">
            <h1 class="page-title">${category.name}</h1>
            <span class="cat-sub">${touched} von ${catTasks.length} Quests heute</span>
          </div>
          <div class="cat-today">
            <strong>${pts}</strong>
            <span>P heute</span>
          </div>
        </div>
        <div class="cat-bar" aria-hidden="true"><span style="width:${share}%"></span></div>
      </header>
      ${koraTips[category.id] ? koraBubble(koraTips[category.id], true) : ''}
      <ul class="quests">${list}</ul>
      ${addForm(category)}
      ${doneList}
    </div>`;
}

// Journal-Seite: alle Einträge, neueste zuerst
export function journalView(state) {
  const cat = categories.find((c) => c.id === 'leben');
  const entries = [...state.journal].sort((a, b) => b.t - a.t);

  let html = '';
  let lastDay = '';
  for (const j of entries) {
    if (j.day !== lastDay) {
      lastDay = j.day;
      const date = new Date(j.t).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      html += `<h2 class="j-day">${date}</h2>`;
    }
    html += `
      <article class="j-entry">
        <div class="j-meta">
          <span>${timeOf(j.t)} Uhr</span>
          <button class="link-btn" data-action="journal-delete" data-id="${j.id}">Löschen</button>
        </div>
        <p>${esc(j.text)}</p>
      </article>`;
  }

  return `
    <div class="cat-page" style="--color:${cat.color}">
      <header class="cat-hero">
        <a class="back" href="#/leben">‹ ${cat.name}</a>
        <div class="cat-hero-main">
          <span class="cat-icon" aria-hidden="true">📓</span>
          <div class="cat-hero-text">
            <h1 class="page-title">Mein Journal</h1>
            <span class="cat-sub">${entries.length} ${entries.length === 1 ? 'Eintrag' : 'Einträge'}</span>
          </div>
        </div>
      </header>
      ${
        entries.length
          ? html
          : koraBubble({ mood: 'love', text: 'Hier landen deine Journal-Einträge. Schreib einfach los – egal wie kurz 📝' }, true)
      }
    </div>`;
}

// Kleiner Hinweis auf der Startseite, wenn ein Timer läuft
export function timerBanner(state) {
  const timer = state.timer;
  if (!timer) return '';
  const task = taskById(timer.taskId);
  if (!task) return '';
  const cat = categories.find((c) => c.id === task.cat);
  const rest = timerRemaining(timer);
  return `
    <a class="timer-banner" href="#/${cat.id}" style="--color:${cat.color}">
      <span>⏱ ${esc(task.name)}</span>
      <strong>${rest > 0 ? `<span data-timer>${formatMs(rest)}</span>` : 'Punkte abholen ›'}</strong>
    </a>`;
}
