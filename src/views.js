// Tab-Seiten: Quests, Kapseln, Profil + die Leiste unten
import { activeCategories } from './categories.js';
import { LOG_V, logUnseen } from './version.js';
import { allTasks, taskActive } from './tasks.js';
import { dayPoints, entriesToday } from './store.js';
import { renderProfile } from './profile.js';
import { achievementsSection, titleOf } from './achievements.js';
import { koraBubble, koraImg } from './kora.js';
import { esc } from './util.js';
import { personalSection } from './personal.js';
import { avatarHtml, avatarSrc } from './profiles.js';
import { simUli, simUliButton, profileGarfHtml } from './garf-pet.js';
import { debugButton } from './debug.js';
import { mjSimPanel, mjSimButton } from './minijesse.js';
import { showMjOnOwnProfile, profileMjHtml } from './mj-profile.js';
import { tdButton } from './td.js';
import { resolutionsCard } from './newyear.js';

// Eigene Icons für die Leiste (gefüllt, abgerundet, beige – Farbe per CSS über currentColor).
// .gap-Striche trennen überlappende Formen (z. B. die zwei Taschen) in der Farbe der Leiste.
const svg = (inner) => `<svg class="tab-svg" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
const sword = 'M21.2 2.3 21.5 6.3 10.6 17.2 6.8 13.4 17.7 2.6Z';
const swordBits = '<path d="M4.6 12.4l7 7" class="ln"/><path d="M7.6 16.4 4.2 19.8" class="ln"/><circle cx="3.6" cy="20.4" r="1.9"/>';
export const TAB_ICONS = {
  home: svg('<path d="M12 2.4c.4 0 .8.1 1.1.4L15.4 5V3.9c0-.6.5-1.1 1.1-1.1h1.4c.6 0 1.1.5 1.1 1.1v4.5l2.5 2.3a1.2 1.2 0 0 1-1.5 1.8l-.5-.4v7.6c0 1.1-.9 2-2 2H14v-5.9c0-.5-.4-.9-.9-.9h-2.2c-.5 0-.9.4-.9.9v5.9H6.4c-1.1 0-2-.9-2-2v-7.6l-.5.4a1.2 1.2 0 0 1-1.5-1.8l8.5-7.9c.3-.3.7-.4 1.1-.4Z"/>'),
  quests: svg(`<g transform="matrix(-1 0 0 1 24 0)"><path d="${sword}"/>${swordBits}</g><path d="${sword}" class="gap"/><path d="${sword}"/>${swordBits}`),
  journal: svg('<path fill-rule="evenodd" d="M6.6 2h11c1.5 0 2.7 1.2 2.7 2.7v14.6c0 1.5-1.2 2.7-2.7 2.7h-11C5.1 22 3.9 20.8 3.9 19.3V4.7C3.9 3.2 5.1 2 6.6 2Zm.9 0v20h1.1V2Zm3.4 4.6c-.4 0-.7.3-.7.7v2.2c0 .4.3.7.7.7h5.8c.4 0 .7-.3.7-.7V7.3c0-.4-.3-.7-.7-.7Z"/>'),
  kapseln: svg('<path d="M7.2 7.6V6.4a3.3 3.3 0 0 1 6.6 0v1.2" class="ln"/><path d="M4.4 7.2h12.2c.7 0 1.2.5 1.3 1.2l1.1 11.4c.1.9-.6 1.7-1.5 1.7H3.5c-.9 0-1.6-.8-1.5-1.7L3.1 8.4c.1-.7.6-1.2 1.3-1.2Z"/><path d="M12.6 13.4h8.2c.6 0 1 .4 1.1 1l.8 6.2c.1.8-.5 1.5-1.3 1.5h-9.4c-.8 0-1.4-.7-1.3-1.5l.8-6.2c.1-.6.5-1 1.1-1Z" class="gap"/><path d="M14.6 13.6v-.9a2.1 2.1 0 0 1 4.2 0v.9" class="ln"/><path d="M12.6 13.4h8.2c.6 0 1 .4 1.1 1l.8 6.2c.1.8-.5 1.5-1.3 1.5h-9.4c-.8 0-1.4-.7-1.3-1.5l.8-6.2c.1-.6.5-1 1.1-1Z"/>'),
  freunde: svg('<path d="M7.4 4.6H4.3v1.6a4.1 4.1 0 0 0 3.9 4.1M16.6 4.6h3.1v1.6a4.1 4.1 0 0 1-3.9 4.1" class="ln"/><path d="M7.6 2.6h8.8c.6 0 1 .4 1 1v4.8a5.4 5.4 0 0 1-10.8 0V3.6c0-.6.4-1 1-1Z"/><path d="M10.8 13.4h2.4l.4 3.8h-3.2Z"/><rect x="6.8" y="17.2" width="10.4" height="4" rx="1.4"/>'),
  profil: svg('<circle cx="12" cy="7.6" r="4.6"/><path d="M3.6 20.2c.6-4.3 4-6.9 8.4-6.9s7.8 2.6 8.4 6.9c.1.9-.6 1.6-1.5 1.6H5.1c-.9 0-1.6-.7-1.5-1.6Z"/>'),
};

export const TABS = [
  { id: 'home', href: '#/', icon: '🏠', label: 'Start' },
  { id: 'quests', href: '#/quests', icon: '⚔️', label: 'Quests' },
  { id: 'journal', href: '#/journal', icon: '📓', label: 'Journal' },
  { id: 'kapseln', href: '#/kapseln', icon: '🛍️', label: 'Shop' },
  { id: 'freunde', href: '#/freunde', icon: '🏆', label: 'Freunde' },
  { id: 'profil', href: '#/profil', icon: '👤', label: 'Profil' },
];

// PC: Chrome/Edge bieten "Als App installieren" an – das Ereignis merken wir uns
let installEvent = null;
export const canInstall = () => !!installEvent;
export function setInstallEvent(e) {
  installEvent = e;
}
export async function runInstall() {
  if (!installEvent) return false;
  const ev = installEvent;
  installEvent = null;
  ev.prompt();
  const { outcome } = await ev.userChoice.catch(() => ({ outcome: 'dismissed' }));
  return outcome === 'accepted';
}

export function tabBar(active, state) {
  return `
    <nav class="tabbar" aria-label="Navigation">
      <a class="side-brand" href="#/" aria-hidden="true" tabindex="-1">
        <img src="${import.meta.env.BASE_URL}icon-192.png" alt="" />
        <span>Kora<small>Level &amp; Quests</small></span>
      </a>
      ${TABS.map(
        (t) => `
        <a class="tab ${t.id === active ? 'is-active' : ''}" href="${t.href}" ${t.id === active ? 'aria-current="page"' : ''}>
          <span class="tab-icon" aria-hidden="true">${t.id === 'profil' && state && avatarSrc(state) ? avatarHtml(state, 26, 'tab-avatar') : TAB_ICONS[t.id] || t.icon}</span>
          <span class="tab-label">${t.label}</span>
        </a>`
      ).join('')}
      ${
        canInstall()
          ? '<button class="side-install" type="button" data-action="pc-install">💻 Kora installieren<small>als App auf diesem PC</small></button>'
          : ''
      }
      <span class="side-hint">Tasten 1–6 wechseln die Seiten</span>
    </nav>`;
}

const fmt = (n) => n.toLocaleString('de-DE');

// ---------- Quests ----------

export function questsView(state) {
  const today = dayPoints(state);
  const doneToday = entriesToday(state);
  const cards = activeCategories(state)
    .map((c) => {
      const list = allTasks().filter((t) => t.cat === c.id && taskActive(state, t));
      const touched = list.filter((t) => doneToday.some((e) => e.task === t.id)).length;
      const share = Math.min(today[c.id] / state.dailyGoal, 1) * 100;
      return `
        <li>
          <a class="qcat" href="#/${c.id}" style="--color:${c.color}">
            <span class="qcat-icon" aria-hidden="true">${c.icon}</span>
            <span class="qcat-main">
              <span class="qcat-name">${c.name}</span>
              <span class="qcat-sub">${touched} von ${list.length} Quests heute</span>
              <span class="qcat-bar"><i style="width:${share}%"></i></span>
            </span>
            <span class="qcat-pts"><strong>${today[c.id]}</strong> P</span>
          </a>
        </li>`;
    })
    .join('');

  return `
    <div class="tab-page">
      <header class="tab-head">
        <h1 class="page-title">Quests</h1>
        <span class="tab-sub">Heute schon ${Object.values(today).reduce((a, b) => a + b, 0)} von ${state.dailyGoal} Punkten</span>
      </header>
      ${personalSection(state)}
      <ul class="qcats">${cards}</ul>
    </div>`;
}

// ---------- Profil ----------

export function profileView(state) {
  return `
    <div class="tab-page">
      <header class="tab-head tab-head-row">
        <div>
          <h1 class="page-title">${esc(state.name)}</h1>
          ${titleOf(state) ? `<span class="profile-title">🎖️ ${esc(titleOf(state))}</span>` : ''}
          <span class="tab-sub">Gesamt ${fmt(state.totalPoints)} Punkte · 🪙 ${fmt(state.tokens)} Tokens</span>
        </div>
        <a class="tab-avatar-big" href="#/einstellungen" aria-label="Profilbild ändern">${avatarHtml(state, 64)}</a>
      </header>
      <div class="sim-tools">${debugButton(state)}${tdButton(state)}${simUliButton(state)}${mjSimButton(state)}</div>
      ${mjSimPanel(state)}
      ${simUli(state) ? profileGarfHtml() : ''}
      ${showMjOnOwnProfile(state) ? profileMjHtml() : ''}
      ${renderProfile(state)}
      ${achievementsSection(state)}
      ${resolutionsCard(state)}
      <a class="data-me settings-link st-link" href="#/statistik">
        <span class="st-link-icon">📊</span>
        <span class="data-me-txt"><strong>Statistik & Rückblick</strong>Deine Zahlen, Rekorde und dein Jahresrückblick</span>
        <span class="data-me-edit">›</span>
      </a>
      <button class="data-me settings-link wn-row" data-action="whats-new">
        <span class="st-link-icon">📋</span>
        <span class="data-me-txt"><strong>Was ist neu? ${logUnseen(state) ? '<em class="wn-new">NEU</em>' : ''}</strong>Update-Log – Version ${LOG_V}</span>
        <span class="data-me-edit">›</span>
      </button>
      <a class="data-me settings-link" href="#/einstellungen">
        ${avatarHtml(state, 44)}
        <span class="data-me-txt"><strong>Profil & Einstellungen</strong>Bild, Name, Tagesziel, Sicherung</span>
        <span class="data-me-edit">›</span>
      </a>
    </div>`;
}
