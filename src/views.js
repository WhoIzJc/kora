// Tab-Seiten: Quests, Slots, Profil + die Leiste unten
import { activeCategories, lockedSkills } from './categories.js';
import { allTasks } from './tasks.js';
import { dayPoints, entriesToday } from './store.js';
import { renderProfile } from './profile.js';
import { koraBubble, koraImg } from './kora.js';
import { esc } from './util.js';

export const TABS = [
  { id: 'home', href: '#/', icon: '🏠', label: 'Start' },
  { id: 'quests', href: '#/quests', icon: '⚔️', label: 'Quests' },
  { id: 'journal', href: '#/journal', icon: '📓', label: 'Journal' },
  { id: 'slots', href: '#/slots', icon: '🎰', label: 'Slots' },
  { id: 'profil', href: '#/profil', icon: '👤', label: 'Profil' },
];

export function tabBar(active) {
  return `
    <nav class="tabbar" aria-label="Navigation">
      ${TABS.map(
        (t) => `
        <a class="tab ${t.id === active ? 'is-active' : ''}" href="${t.href}" ${t.id === active ? 'aria-current="page"' : ''}>
          <span class="tab-icon" aria-hidden="true">${t.icon}</span>
          <span class="tab-label">${t.label}</span>
        </a>`
      ).join('')}
    </nav>`;
}

const fmt = (n) => n.toLocaleString('de-DE');

// ---------- Quests ----------

export function questsView(state) {
  const today = dayPoints(state);
  const doneToday = entriesToday(state);
  const cards = activeCategories(state)
    .map((c) => {
      const list = allTasks().filter((t) => t.cat === c.id && !t.hidden);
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

  const locked = lockedSkills(state)
    .map(
      (c) => `
      <section class="skill-lock" style="--color:${c.color}">
        <span class="skill-badge">Neuer Skill</span>
        <div class="skill-row">
          <span class="qcat-icon">${c.icon}</span>
          <div>
            <h3>${c.name}</h3>
            <p>${c.pitch}</p>
          </div>
        </div>
        <button class="skill-btn" data-action="skill-unlock" data-skill="${c.id}">🔓 Freischalten</button>
      </section>`
    )
    .join('');

  return `
    <div class="tab-page">
      <header class="tab-head">
        <h1 class="page-title">Quests</h1>
        <span class="tab-sub">Heute schon ${Object.values(today).reduce((a, b) => a + b, 0)} von ${state.dailyGoal} Punkten</span>
      </header>
      <ul class="qcats">${cards}</ul>
      ${locked ? `<h2 class="section-title section-gap">Extra-Skills</h2>${locked}` : ''}
    </div>`;
}

// ---------- Slots (kommt später) ----------

export const SPIN_COST = 50; // vorläufig – wird mit den Bildern zusammen gebalanced

export function slotsView(state) {
  const reels = ['?', '?', '?'].map((r, i) => `<span class="reel" style="--i:${i}">${r}</span>`).join('');
  return `
    <div class="tab-page">
      <header class="tab-head">
        <h1 class="page-title">Slot Machine</h1>
        <span class="tab-sub">Lustige Bilder gewinnen – mit deinen Tokens</span>
      </header>
      <section class="token-card">
        <span class="token-coin" aria-hidden="true">🪙</span>
        <div>
          <strong class="token-amount">${fmt(state.tokens)}</strong>
          <span class="token-label">Tokens</span>
        </div>
      </section>
      <section class="slot">
        <div class="slot-top">KORA SLOTS</div>
        <div class="reels">${reels}</div>
        <button class="slot-spin" disabled>Drehen · ${SPIN_COST} 🪙</button>
        <span class="slot-soon">Bald verfügbar</span>
      </section>
      ${koraBubble({ mood: 'wink', text: 'Hier baue ich gerade etwas Lustiges auf 🎰 Sammle schon mal Tokens – für jeden Punkt bekommst du einen!' }, true)}
      <section class="info-card">
        <h3>Punkte oder Tokens?</h3>
        <p><strong>Punkte</strong> bleiben für immer – sie zählen für Level, Rang und Stats.</p>
        <p><strong>Tokens</strong> bekommst du genauso viele dazu. Die darfst du aber ausgeben: hier in der Slot Machine. Deine Punkte verlierst du dabei nie.</p>
      </section>
    </div>`;
}

// ---------- Profil ----------

export function profileView(state) {
  return `
    <div class="tab-page">
      <header class="tab-head tab-head-row">
        <div>
          <h1 class="page-title">${esc(state.name)}</h1>
          <span class="tab-sub">Gesamt ${fmt(state.totalPoints)} Punkte · 🪙 ${fmt(state.tokens)} Tokens</span>
        </div>
        <span class="tab-kora">${koraImg('cheer', 64)}</span>
      </header>
      ${renderProfile(state)}
      <h2 class="section-title section-gap">Deine Daten</h2>
      <section class="data-card">
        <button class="data-me" data-action="edit-profile">
          <span class="data-me-avatar">${esc(state.name.slice(0, 1).toUpperCase())}</span>
          <span class="data-me-txt"><strong>${esc(state.name)}</strong>Tagesziel ${state.dailyGoal} Punkte</span>
          <span class="data-me-edit">Ändern ›</span>
        </button>
        <p>Alles ist nur auf diesem Handy gespeichert. Mach ab und zu eine Sicherung – z. B. in „Dateien“ oder per AirDrop. (Fotos sind nicht in der Sicherung enthalten.)</p>
        <div class="data-actions">
          <button class="opt" data-action="backup-export"><span class="opt-label">💾 Sicherung erstellen</span></button>
          <label class="opt data-import">
            <span class="opt-label">📂 Sicherung laden</span>
            <input type="file" accept="application/json,.json" data-backup-import hidden />
          </label>
        </div>
      </section>
    </div>`;
}
