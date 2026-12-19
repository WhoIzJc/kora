// Journal-Tab: Kalender (grün = geschrieben), heute schreiben, Foto des Tages
import { taskById, taskFull } from './tasks.js';
import { dayKey, entriesToday, loadDraft } from './store.js';
import { koraBubble } from './kora.js';
import { esc, hash } from './util.js';

// ✍️ Keine leere Seite: Kora schlägt jeden Tag drei andere Anfänge vor (antippen = steht im Textfeld)
const PROMPTS = [
  'Heute hat mich zum Lachen gebracht:',
  'Wofür bin ich heute dankbar?',
  'Was lief heute besser als gedacht?',
  'Ein kleiner Moment, den ich behalten will:',
  'Was hat mich heute Energie gekostet – und was hat sie zurückgegeben?',
  'Worauf freue ich mich morgen?',
  'Mit wem habe ich heute gern Zeit verbracht?',
  'Was habe ich heute Neues gelernt?',
  'Was würde ich meinem Ich von heute Morgen sagen?',
  'Darauf bin ich heute ein bisschen stolz:',
  'Was hat mich heute genervt – und ist es morgen noch wichtig?',
  'Ein Song, der zu meinem Tag passt:',
  'Was möchte ich morgen anders machen?',
  'Wem könnte ich morgen eine Freude machen?',
  'Drei Wörter für meinen Tag:',
  'Was hat mich heute überrascht?',
  'Wie geht es meinem Körper heute?',
  'Was habe ich heute für mich getan?',
];
// Was man selbst geschrieben hat (ohne die eingefügten Anfänge) – nur das zählt für die Punkte
export const ownWords = (text) => PROMPTS.reduce((t, q) => t.split(q).join(''), String(text || '')).trim();
function todayPrompts(day) {
  const start = hash(`p${day}`) % PROMPTS.length;
  return [0, 6, 12].map((o) => PROMPTS[(start + o) % PROMPTS.length]);
}

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const timeOf = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

// Welcher Monat / Tag gerade angezeigt wird
export const cal = { month: dayKey().slice(0, 7), day: dayKey() };

export function shiftMonth(delta) {
  const [y, m] = cal.month.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  cal.month = dayKey(d).slice(0, 7);
}

function calendar(state) {
  const written = new Set(state.journal.map((j) => j.day));
  const photos = new Set(state.photoDays);
  const today = dayKey();
  const [y, m] = cal.month.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const days = new Date(y, m, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Montag = 0

  let cells = '<span class="cal-cell is-empty"></span>'.repeat(lead);
  for (let d = 1; d <= days; d++) {
    const key = `${cal.month}-${String(d).padStart(2, '0')}`;
    const cls = [
      'cal-cell',
      written.has(key) && 'is-written',
      key === today && 'is-today',
      key === cal.day && 'is-selected',
      key > today && 'is-future',
    ]
      .filter(Boolean)
      .join(' ');
    cells += `<button class="${cls}" data-action="cal-day" data-day="${key}" ${key > today ? 'disabled' : ''}>
      ${d}${photos.has(key) ? '<i class="cal-photo"></i>' : ''}
    </button>`;
  }

  const monthName = first.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
  const inMonth = [...written].filter((k) => k.startsWith(cal.month)).length;
  const isCurrent = cal.month === today.slice(0, 7);
  return `
    <section class="cal">
      <div class="cal-head">
        <button class="cal-nav" data-action="cal-prev" aria-label="Vorheriger Monat">‹</button>
        <div class="cal-title">
          <strong>${monthName}</strong>
          <span>${inMonth} ${inMonth === 1 ? 'Tag' : 'Tage'} geschrieben</span>
        </div>
        <button class="cal-nav" data-action="cal-next" aria-label="Nächster Monat" ${isCurrent ? 'disabled' : ''}>›</button>
      </div>
      <div class="cal-grid">
        ${WEEKDAYS.map((w) => `<span class="cal-wd">${w}</span>`).join('')}
        ${cells}
      </div>
      <div class="cal-legend">
        <span><i class="lg-written"></i> geschrieben</span>
        <span><i class="cal-photo"></i> Foto</span>
      </div>
    </section>`;
}

// Längste aktuelle Serie an Tagen mit Eintrag
function streak(state) {
  const written = new Set(state.journal.map((j) => j.day));
  const d = new Date();
  if (!written.has(dayKey(d))) d.setDate(d.getDate() - 1); // heute noch offen zählt nicht als Bruch
  let n = 0;
  while (written.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function photoBlock(state, day, isToday) {
  const has = state.photoDays.includes(day);
  if (has) {
    return `
      <figure class="j-photo">
        <img data-photo-day="${day}" alt="Foto des Tages" />
        ${isToday ? '<button class="j-photo-del" data-action="photo-delete" aria-label="Foto entfernen">×</button>' : ''}
      </figure>`;
  }
  if (!isToday) return '';
  const pts = taskById('foto').variants[0].points;
  return `
    <label class="j-photo-add">
      <input type="file" accept="image/*" data-photo-input hidden />
      <span class="j-photo-icon">📷</span>
      <span class="j-photo-txt"><strong>Foto des Tages</strong>Ein Moment von heute</span>
      <span class="opt-pts">+${pts}</span>
    </label>`;
}

function entriesFor(state, day) {
  return state.journal
    .filter((j) => j.day === day)
    .sort((a, b) => b.t - a.t)
    .map(
      (j) => `
      <article class="j-entry">
        <div class="j-meta">
          <span>${timeOf(j.t)} Uhr</span>
          <button class="link-btn" data-action="journal-delete" data-id="${j.id}">Löschen</button>
        </div>
        <p>${esc(j.text)}</p>
      </article>`
    )
    .join('');
}

export function journalTab(state) {
  const today = dayKey();
  const isToday = cal.day === today;
  const task = taskById('journal');
  const full = taskFull(task, entriesToday(state));
  const pts = task.variants[0].points;
  const s = streak(state);

  const dateLabel = new Date(cal.day + 'T12:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const entries = entriesFor(state, cal.day);

  const writer = isToday
    ? `
      <div class="j-write">
        <div class="j-prompts" aria-label="Schreibanstöße">
          <span class="j-prompts-head">Kora fragt</span>
          ${todayPrompts(today)
            .map((q) => `<button class="j-prompt" data-action="journal-prompt" data-q="${esc(q)}">${esc(q)}</button>`)
            .join('')}
        </div>
        <textarea class="j-input" data-journal-draft rows="5"
          placeholder="Wie geht’s dir heute? Was lief gut, wofür bist du dankbar?">${esc(loadDraft())}</textarea>
        <button class="opt j-save" data-action="journal-save" data-task="journal">
          <span class="opt-label">Speichern</span>
          ${full ? '' : `<span class="opt-pts">+${pts}</span>`}
        </button>
        ${full ? '<p class="j-note">Punkte gab es heute schon – weiterschreiben geht trotzdem.</p>' : ''}
      </div>`
    : '';

  const empty =
    !isToday && !entries && !state.photoDays.includes(cal.day)
      ? '<p class="j-empty">An diesem Tag hast du nichts geschrieben.</p>'
      : '';

  return `
    <div class="tab-page" style="--color:#2ec27e">
      <header class="tab-head">
        <h1 class="page-title">Journal</h1>
        <span class="tab-sub">${state.journal.length} ${state.journal.length === 1 ? 'Eintrag' : 'Einträge'}${
          s > 1 ? ` · 🔥 ${s} Tage in Folge` : ''
        }</span>
      </header>
      ${calendar(state)}
      <h2 class="section-title section-gap">${isToday ? 'Heute' : esc(dateLabel)}</h2>
      ${photoBlock(state, cal.day, isToday)}
      ${writer}
      ${entries}
      ${empty}
      ${
        !state.journal.length && isToday
          ? koraBubble({ mood: 'love', text: 'Schreib einfach los – egal wie kurz. Ich lese nicht mit, versprochen 🙈' }, true)
          : ''
      }
    </div>`;
}
