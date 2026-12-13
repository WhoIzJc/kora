// Countdowns ⏳ – „Wie lange noch bis …?“
// Fest eingebaut: Weihnachten (für alle) + Abi-Termine (nur für Schüler:innen, profile.school).
// Eigene Countdowns: state.countdowns = [{ id, title, icon, date: 'JJJJ-MM-TT', start: 'JJJJ-MM-TT' }]
// Ausgeblendete eingebaute: state.cdHidden = ['xmas', …]
import { esc } from './util.js';
import { dayKey } from './store.js';
import { profileFor } from './profiles.js';

const DAY = 86400000;
const toDate = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY);
const fmtDate = (key) => toDate(key).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

export const CD_ICONS = ['⏳', '🎉', '🎂', '✈️', '🏖️', '🎓', '💕', '🎄', '🎫', '🏐', '⭐', '🦖'];

// Eingebaute Countdowns
function builtIns(state, today) {
  const list = [];
  // Weihnachten: Heiligabend, nach dem 26.12. springt er aufs nächste Jahr
  const y = Number(today.slice(0, 4));
  const xmasYear = today > `${y}-12-26` ? y + 1 : y;
  list.push({
    id: 'xmas',
    builtIn: true,
    icon: '🎄',
    title: 'Weihnachten',
    date: `${xmasYear}-12-24`,
    start: `${xmasYear - 1}-12-27`,
    done: 'Frohe Weihnachten! 🎄🎁',
  });
  if (profileFor(state)?.school) {
    // Sachsen-Anhalt, Schuljahr 2026/27 (Terminplan Abitur 2027)
    list.push({
      id: 'abi-start',
      builtIn: true,
      icon: '✍️',
      title: 'Abi-Prüfungen starten',
      date: '2027-04-13',
      start: '2026-08-15',
      done: 'Heute geht’s los – du rockst das! 💪📚',
    });
    list.push({
      id: 'abi-ende',
      builtIn: true,
      icon: '🎓',
      title: 'Letzter Schultag & Abizeugnis',
      date: '2027-07-09',
      start: '2026-08-15',
      done: 'ABI GESCHAFFT! 🎓🎉',
    });
  }
  return list;
}

export function countdownList(state, today = dayKey()) {
  const hidden = state.cdHidden || [];
  const own = (state.countdowns || []).filter((c) => daysBetween(today, c.date) >= -1); // 1 Tag „vorbei“ noch zeigen
  return [...builtIns(state, today).filter((c) => !hidden.includes(c.id) && daysBetween(today, c.date) >= 0), ...own].sort(
    (a, b) => a.date.localeCompare(b.date)
  );
}

// Kreis: wie viel der Wartezeit ist noch übrig?
function ring(c, today) {
  const left = daysBetween(today, c.date);
  const total = Math.max(1, daysBetween(c.start || today, c.date));
  const share = Math.max(0, Math.min(1, left / total)); // 1 = noch alles vor dir, 0 = geschafft
  const R = 34;
  const L = 2 * Math.PI * R;
  const hue = left <= 0 ? 140 : left <= 7 ? 25 : left <= 30 ? 45 : 200;
  const center =
    left > 0
      ? `<strong>${left}</strong><small>${left === 1 ? 'Tag' : 'Tage'}</small>`
      : left === 0
        ? '<strong class="cd-today">🎉</strong><small>heute!</small>'
        : '<strong class="cd-today">✅</strong><small>vorbei</small>';
  return `
    <div class="cd-ring" style="--hue:${hue}">
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle class="cd-track" cx="40" cy="40" r="${R}" />
        <circle class="cd-bar" cx="40" cy="40" r="${R}"
          stroke-dasharray="${(L * (left <= 0 ? 1 : Math.max(share, 0.02))).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 40 40)" />
      </svg>
      <span class="cd-center">${center}</span>
    </div>`;
}

let formOpen = false;

export function countdownSection(state) {
  const today = dayKey();
  const list = countdownList(state, today);
  const cards = list
    .map((c) => {
      const left = daysBetween(today, c.date);
      const weeks = left > 13 ? ` · ${Math.floor(left / 7)} Wochen` : '';
      return `
      <article class="cd-card ${left <= 0 ? 'is-done' : ''}">
        <button class="cd-x" data-action="cd-remove" data-cd="${esc(c.id)}" aria-label="Countdown ausblenden">×</button>
        ${ring(c, today)}
        <h4>${esc(c.icon)} ${esc(c.title)}</h4>
        <p>${left <= 0 && c.done ? esc(c.done) : `${fmtDate(c.date)}${weeks}`}</p>
      </article>`;
    })
    .join('');
  const tomorrow = new Date(Date.now() + DAY).toLocaleDateString('sv');
  const form = formOpen
    ? `
      <form class="cd-form" data-cd-form>
        <label class="field"><span>Wofür?</span><input name="title" maxlength="40" placeholder="z. B. Urlaub, Geburtstag, Konzert" required /></label>
        <label class="field"><span>Wann?</span><input name="date" type="date" min="${tomorrow}" required /></label>
        <div class="cd-icons">${CD_ICONS.map(
          (i, n) => `<label><input type="radio" name="icon" value="${i}" ${n === 0 ? 'checked' : ''} /><span>${i}</span></label>`
        ).join('')}</div>
        <div class="cd-form-row">
          <button class="set-btn is-quiet" type="button" data-action="cd-cancel">Abbrechen</button>
          <button class="set-btn" type="submit">⏳ Countdown starten</button>
        </div>
      </form>`
    : '';
  return `
    <section class="cd-section">
      <div class="cd-head">
        <h3>⏳ Countdowns</h3>
        ${formOpen ? '' : '<button class="cd-add" data-action="cd-new">+ Neu</button>'}
      </div>
      ${form}
      <div class="cd-list">${cards || '<p class="cd-empty">Noch kein Countdown. Worauf freust du dich?</p>'}</div>
      ${(state.cdHidden || []).length ? '<button class="cd-restore" data-action="cd-restore">Ausgeblendete wieder anzeigen</button>' : ''}
    </section>`;
}

// Klicks: gibt true zurück, wenn neu gezeichnet werden soll
export function countdownAction(action, btn, state) {
  if (action === 'cd-new') formOpen = true;
  else if (action === 'cd-cancel') formOpen = false;
  else if (action === 'cd-restore') {
    state.cdHidden = [];
    return 'save';
  }
  else if (action === 'cd-remove') {
    const id = btn.dataset.cd;
    if ((state.countdowns || []).some((c) => c.id === id)) {
      state.countdowns = state.countdowns.filter((c) => c.id !== id);
    } else {
      state.cdHidden = [...new Set([...(state.cdHidden || []), id])];
    }
    return 'save';
  }
  return 'render';
}

export function countdownSubmit(form, state) {
  const data = new FormData(form);
  const title = String(data.get('title') || '').trim().slice(0, 40);
  const date = String(data.get('date') || '');
  if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date <= dayKey()) return null;
  const icon = CD_ICONS.includes(data.get('icon')) ? data.get('icon') : '⏳';
  state.countdowns = [...(state.countdowns || []), { id: `cd-${Date.now().toString(36)}`, title, icon, date, start: dayKey() }];
  formOpen = false;
  const left = daysBetween(dayKey(), date);
  return `Countdown gestartet: noch ${left} ${left === 1 ? 'Tag' : 'Tage'} bis „${title}“ ${icon}`;
}
