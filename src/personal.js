// Main Quests, persönliche Einmal-Quests und die Einstellungen
import { categories } from './categories.js';
import { mainQuests, mainStepDone, mainDoneCount, availableQuests, lockedQuestCount, avatarHtml, profileFor } from './profiles.js';
import { GOALS } from './onboarding.js';
import { esc } from './util.js';
import { questTag } from './group.js';
import { pushStatus, REMIND_HOURS } from './push.js';
import { VERSION, logUnseen } from './version.js';
import { tiktokCard } from './tiktok.js';
import { accountCard } from './account.js';
import { detoxCards } from './detox.js';
import { gymCard } from './gym.js';
import { backupInfo } from './backup.js';
import { missionsSection } from './missions.js';

const fmt = (n) => n.toLocaleString('de-DE');
const catOf = (id) => categories.find((c) => c.id === id) || categories[0];

function mainCard(state, m) {
  const done = mainDoneCount(state, m);
  const total = m.steps.reduce((a, s) => a + s.points, 0);
  const earned = m.steps.reduce((a, s, i) => a + (mainStepDone(state, m, i) ? s.points : 0), 0);
  const finished = done >= m.steps.length;
  const steps = m.steps
    .map((s, i) => {
      const ok = mainStepDone(state, m, i);
      const open = !ok && (m.free || i === done); // free: jede offene Etappe abhakbar
      const state_ = ok ? 'is-done' : open ? 'is-next' : '';
      return `
        <li class="main-step ${state_}">
          <span class="main-dot">${ok ? '✓' : i + 1}</span>
          <span class="main-step-label">${esc(s.label)}</span>
          ${
            open
              ? `<button class="main-go" data-action="main-step" data-main="${m.id}" data-step="${i}">+${fmt(s.points)}</button>`
              : `<span class="main-step-pts">+${fmt(s.points)}</span>`
          }
        </li>`;
    })
    .join('');
  return `
    <section class="main-quest ${finished ? 'is-finished' : ''}" style="--color:${catOf(m.cat).color}">
      <span class="main-badge">${esc(m.badge || '★ Main Quest')}</span>
      <div class="main-head">
        <span class="main-icon" aria-hidden="true">${m.icon}</span>
        <div>
          <h3>${esc(m.title)}</h3>
          <p>${esc(m.text)}</p>
        </div>
      </div>
      ${m.note ? `<p class="main-note">${esc(m.note)}</p>` : ''}
      <div class="main-bar"><i style="width:${(earned / total) * 100}%"></i></div>
      <span class="main-sum">${fmt(earned)} / ${fmt(total)} P · ${m.free ? `${done} von ${m.steps.length} geschafft` : `Etappe ${Math.min(done + 1, m.steps.length)} von ${m.steps.length}`}</span>
      ${finished ? '<p class="main-win">🏆 Geschafft! Legendär.</p>' : `<ol class="main-steps">${steps}</ol>`}
    </section>`;
}

const daysSince = (day) => Math.max(0, Math.round((new Date(new Date().toLocaleDateString('sv')) - new Date(day)) / 864e5));

function questRow(q, state) {
  const c = catOf(q.cat);
  const g = q.goal && state.questGoals?.[q.id];
  // 🎯 Ziel-Quest: erst Ziel festlegen, dann (später) abhaken
  if (q.goal) {
    const d = g ? daysSince(g.day) : 0;
    const left = (q.goal.days || 0) - (d + 1); // Tage nach heute
    return `
    <li class="pq ${g ? 'has-goal' : ''}" style="--color:${c.color}">
      <span class="q-icon" aria-hidden="true">${q.icon}</span>
      <span class="pq-txt">
        <strong>${esc(q.title)}</strong>
        <span>${esc(q.text)}</span>
        ${
          g
            ? `<span class="pq-goal">🎯 ${esc(g.text)}<small>${left > 0 ? `Tag ${d + 1} von ${q.goal.days} · noch ${left} ${left === 1 ? 'Tag' : 'Tage'}` : left === 0 ? `Tag ${q.goal.days} von ${q.goal.days} – letzter Tag!` : 'Zeit um – geschafft?'} · <button class="pq-goal-edit" data-action="quest-goal-edit" data-quest="${q.id}">ändern</button></small></span>`
            : ''
        }
        <em>${c.icon} ${c.short}${g ? '' : ' · erst Ziel festlegen'}</em>
      </span>
      ${
        g
          ? `<button class="pq-done" data-action="quest-done" data-quest="${q.id}">✓<span>+${q.points}</span></button>`
          : `<button class="pq-done is-goal" data-action="quest-done" data-quest="${q.id}">🎯<span>Ziel</span></button>`
      }
    </li>`;
  }
  return `
    <li class="pq" style="--color:${c.color}">
      <span class="q-icon" aria-hidden="true">${q.icon}</span>
      <span class="pq-txt">
        <strong>${esc(q.title)}</strong>
        <span>${esc(q.text)}</span>
        ${questTag(q)}<em>${c.icon} ${c.short}</em>
      </span>
      <button class="pq-done" data-action="quest-done" data-quest="${q.id}">${q.input ? '✍️' : '✓'}<span>+${q.points}</span></button>
    </li>`;
}

// Oben im Quests-Tab
export function personalSection(state) {
  const allMains = mainQuests(state);
  const card = (m) => mainCard(state, m);
  const mains =
    allMains.filter((m) => m.pin).map(card).join('') + // zeitlich begrenzte (z. B. 🎄) ganz oben
    tiktokCard(state) + detoxCards(state) + gymCard(state) +
    allMains.filter((m) => !m.pin).map(card).join('');
  const open = availableQuests(state);
  const locked = lockedQuestCount(state);
  const list = open.length
    ? `<ul class="pqs">${open.map((q) => questRow(q, state)).join('')}</ul>`
    : '<p class="j-empty">Alles erledigt – neue Quests kommen mit der Zeit 🌱</p>';
  return `
    ${mains}
    <h2 class="section-title">🎯 Für dich</h2>
    <p class="pq-hint">Bleiben, bis du sie geschafft hast – und bringen extra viele Punkte.</p>
    ${list}
    ${missionsSection(state)}
    ${locked ? `<p class="pq-locked">🔒 ${locked} weitere ${locked === 1 ? 'Quest schaltet' : 'Quests schalten'} sich frei, je öfter du spielst</p>` : ''}
    <h2 class="section-title section-gap">Täglich</h2>`;
}

// ---------- Einstellungen ----------

// ☁️ Foto-Sicherung (backup.js)
function photoSafeHtml(state) {
  const b = backupInfo(state);
  if (!b.all) return '<p class="acc-safe">☁️ Fotos des Tages werden automatisch verschlüsselt in der Cloud gesichert, sobald du welche machst.</p>';
  let msg;
  if (!b.linked) msg = 'Fotos werden gesichert, sobald dein Profil gesichert ist (oben).';
  else if (b.missing) msg = 'Die Foto-Sicherung ist auf dem Server noch nicht eingerichtet (Jesse muss Update 6 ausführen). Deine Fotos sind bis dahin nur auf diesem Handy.';
  else if (b.safe >= b.all) msg = `Alle ${b.all} Fotos sind sicher in der Cloud ✅ Auf einem neuen Handy kommen sie automatisch zurück.`;
  else msg = `${b.safe} von ${b.all} Fotos gesichert – der Rest wird gerade nachgeladen${b.error ? ' (gerade offline?)' : ''}.`;
  return `<p class="acc-safe">☁️ <strong>Foto-Sicherung:</strong> ${msg}</p>`;
}

function pushCard(state) {
  const p = state.push || {};
  const status = pushStatus();
  let body;
  if (status === 'install') {
    body = '<p>Auf dem iPhone gehen Benachrichtigungen nur, wenn Kora auf dem Home-Bildschirm ist: in Safari auf <strong>Teilen → Zum Home-Bildschirm</strong>, dann von dort öffnen.</p>';
  } else if (status === 'unsupported') {
    body = '<p>Dieser Browser kann leider keine Benachrichtigungen.</p>';
  } else if (status === 'denied') {
    body = '<p>Benachrichtigungen sind blockiert. Erlaube sie in den Handy-Einstellungen bei Kora.</p>';
  } else {
    const hours = REMIND_HOURS.map(
      (h) => `<button class="set-chip ${(p.hour || 19) === h ? 'is-on' : ''}" data-action="push-hour" data-hour="${h}">${h}:00</button>`
    ).join('');
    body = `
      <label class="set-toggle">
        <input type="checkbox" data-action="push-on" ${p.on ? 'checked' : ''} />
        <span><strong>Benachrichtigungen</strong><br /><small>Kora meldet sich bei dir</small></span>
      </label>
      ${
        p.on
          ? `<label class="set-toggle">
              <input type="checkbox" data-action="push-reactions" ${p.reactions !== false ? 'checked' : ''} />
              <span><strong>Reaktionen</strong><br /><small>Wenn jemand auf dein Tagesfoto reagiert</small></span>
            </label>
            <label class="set-toggle">
              <input type="checkbox" data-action="push-daily" ${p.daily !== false ? 'checked' : ''} />
              <span><strong>Tägliche Erinnerung</strong><br /><small>Nur wenn dein Tagesziel noch offen ist</small></span>
            </label>
            ${p.daily !== false ? `<div class="set-chips">${hours}</div>` : ''}`
          : ''
      }`;
  }
  return `<section class="set-card"><h3>🔔 Benachrichtigungen</h3>${body}</section>`;
}

export function settingsView(state) {
  const p = profileFor(state);
  const goals = GOALS.map(
    (g) =>
      `<button class="set-chip ${state.dailyGoal === g.points ? 'is-on' : ''}" data-action="settings-goal" data-goal="${g.points}">${g.points}<span>${g.title}</span></button>`
  ).join('');
  const social = [
    [true, '📱 An'],
    [false, '🤝 Aus'],
  ]
    .map(
      ([v, l]) =>
        `<button class="set-chip ${state.socialMedia === v ? 'is-on' : ''}" data-action="settings-social" data-on="${v}">${l}</button>`
    )
    .join('');
  const hasOwn = Boolean(state.avatarData);
  return `
    <div class="tab-page settings">
      <a class="back" href="#/profil">‹ Profil</a>
      <h1 class="page-title">Einstellungen</h1>

      <section class="set-card set-avatar">
        ${avatarHtml(state, 112)}
        <div class="set-avatar-btns">
          <label class="set-btn">📷 Foto wählen<input type="file" accept="image/*" data-avatar-input hidden /></label>
          ${hasOwn || state.avatarOff ? `<button class="set-btn is-quiet" data-action="avatar-reset">${p?.avatar ? '↺ Standardbild' : '✕ Entfernen'}</button>` : ''}
          ${!hasOwn && !state.avatarOff && p?.avatar ? '<button class="set-btn is-quiet" data-action="avatar-off">✕ Kein Bild</button>' : ''}
        </div>
      </section>

      <section class="set-card">
        <h3>Tagesziel</h3>
        <div class="set-chips is-goals">${goals}</div>
      </section>

      ${pushCard(state)}

      <section class="set-card">
        <h3>Social Media</h3>
        <p>Stories, TikToks & Posts als Quests bei Soziales</p>
        <div class="set-chips">${social}</div>
      </section>

      <section class="set-card">
        <h3 data-debug-tap>Interessen</h3>
        <p>Daraus baut Kora deine Daily Offers.</p>
        <button class="set-btn" data-action="edit-interests">🎯 Interessen ändern</button>
      </section>

      <section class="set-card">
        <h3>Tutorial</h3>
        <p>Kora zeigt dir nochmal, was wo ist.</p>
        <button class="set-btn" data-action="tutorial">🧭 Tutorial ansehen</button>
      </section>

      <section class="set-card">
        <h3>Profil & Sicherung</h3>
        ${accountCard(state)}
        ${photoSafeHtml(state)}
        <div class="data-actions">
          <button class="opt" data-action="backup-export"><span class="opt-label">💾 Sicherung erstellen</span></button>
          <label class="opt data-import">
            <span class="opt-label">📂 Sicherung laden</span>
            <input type="file" accept="application/json,.json" data-backup-import hidden />
          </label>
        </div>
      </section>

      <section class="set-card about-card">
        <h3>Über Kora</h3>
        <p>Version ${VERSION} · mit 💛 für euch gebaut</p>
        <button class="set-btn" data-action="whats-new">🎉 Was ist neu?${logUnseen(state) ? ' <em class="wn-new">NEU</em>' : ''}</button>
      </section>
    </div>`;
}
