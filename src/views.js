// Tab-Seiten: Quests, Kapseln, Profil + die Leiste unten
import { activeCategories } from './categories.js';
import { allTasks, taskActive } from './tasks.js';
import { dayPoints, entriesToday } from './store.js';
import { renderProfile } from './profile.js';
import { achievementsSection, titleOf } from './achievements.js';
import { koraBubble, koraImg } from './kora.js';
import { esc } from './util.js';
import { personalSection } from './personal.js';
import { avatarHtml, avatarSrc } from './profiles.js';
import { simUli, simUliButton, profileGarfHtml } from './garf-pet.js';
import { mjSimPanel, mjSimButton } from './minijesse.js';
import { showMjOnOwnProfile, profileMjHtml } from './mj-profile.js';
import { ui2Button } from './ui2.js';
import { resolutionsCard } from './newyear.js';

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
          <span class="tab-icon" aria-hidden="true">${t.id === 'profil' && state && avatarSrc(state) ? avatarHtml(state, 26, 'tab-avatar') : t.icon}</span>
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
      <div class="sim-tools">${ui2Button(state)}${simUliButton(state)}${mjSimButton(state)}</div>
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
      <a class="data-me settings-link" href="#/einstellungen">
        ${avatarHtml(state, 44)}
        <span class="data-me-txt"><strong>Profil & Einstellungen</strong>Bild, Name, Tagesziel, Sicherung</span>
        <span class="data-me-edit">›</span>
      </a>
    </div>`;
}
