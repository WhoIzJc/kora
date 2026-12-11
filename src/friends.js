// Freunde-Seite: Scoreboard + Tagesfotos der anderen
import { cache, refresh, stale, hasPass, PHOTO_DAYS } from './cloud.js';
import { koraBubble } from './kora.js';
import { presetAvatar } from './profiles.js';
import { dayKey } from './store.js';
import { esc } from './util.js';

let mode = 'week'; // 'week' | 'total' | 'streak'
let bigPhoto = null; // Index im Feed, das gerade groß angezeigt wird

const fmt = (n) => Number(n || 0).toLocaleString('de-DE');
const MEDALS = ['🥇', '🥈', '🥉'];

function avatar(m, size) {
  const src = m.avatar || (m.avatarOff ? null : presetAvatar(m.name));
  // Daten-URL kommt verschlüsselt aus der Gruppe – trotzdem nur echte Bild-URLs zulassen
  const safe = src && (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) || src.startsWith(import.meta.env.BASE_URL));
  return safe
    ? `<img class="avatar" src="${src}" alt="" style="--size:${size}px" />`
    : `<span class="avatar avatar-letter" style="--size:${size}px">${esc((m.name || '?').slice(0, 1).toUpperCase())}</span>`;
}

const MODES = {
  week: { label: 'Diese Woche', value: (m) => m.week, unit: 'P' },
  total: { label: 'Gesamt', value: (m) => m.total, unit: 'P' },
  streak: { label: 'Serie', value: (m) => m.streak, unit: 'Tage' },
};

function board(state) {
  const list = [...(cache.members || [])].filter((m) => !(m.me && state.shareScore === false));
  const M = MODES[mode];
  list.sort((a, b) => M.value(b) - M.value(a) || b.total - a.total);
  const rows = list
    .map((m, i) => {
      const v = M.value(m);
      return `
        <li class="sb-row ${m.me ? 'is-me' : ''}">
          <span class="sb-rank">${v > 0 && i < 3 ? MEDALS[i] : i + 1}</span>
          ${avatar(m, 40)}
          <span class="sb-main">
            <strong>${esc(m.name)}${m.me ? ' <em>(du)</em>' : ''}</strong>
            <span class="sb-sub">Level ${m.level} · 🔥 ${m.streak} · heute ${fmt(m.today)} P</span>
          </span>
          <span class="sb-val"><strong>${fmt(v)}</strong> ${M.unit}</span>
        </li>`;
    })
    .join('');
  return `
    <div class="sb-tabs" role="tablist">
      ${Object.entries(MODES)
        .map(([k, m]) => `<button class="sb-tab ${k === mode ? 'is-active' : ''}" data-action="sb-mode" data-mode="${k}">${m.label}</button>`)
        .join('')}
    </div>
    ${list.length ? `<ol class="sb-list">${rows}</ol>` : '<p class="sb-empty">Noch niemand da – sobald die anderen die App öffnen, tauchen sie hier auf.</p>'}`;
}

function dayLabel(day) {
  const today = dayKey();
  const y = dayKey(new Date(Date.now() - 864e5));
  if (day === today) return 'Heute';
  if (day === y) return 'Gestern';
  return new Date(`${day}T12:00`).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
}

function feed(state) {
  const photos = cache.photos || [];
  const toggle = `
    <label class="set-toggle">
      <input type="checkbox" data-action="share-photos" ${state.sharePhotos ? 'checked' : ''} />
      <span><strong>Meine Tagesfotos teilen</strong><br /><small>Nur für die Gruppe sichtbar, verschwinden nach ${PHOTO_DAYS} Tagen.</small></span>
    </label>`;
  if (!photos.length) return `${toggle}<p class="sb-empty">Noch keine geteilten Fotos.</p>`;
  let html = toggle;
  let last = '';
  photos.forEach((p, i) => {
    if (p.day !== last) {
      if (last) html += '</div>';
      html += `<h3 class="feed-day">${dayLabel(p.day)}</h3><div class="feed-grid">`;
      last = p.day;
    }
    html += `
      <button class="feed-card" data-action="feed-open" data-index="${i}">
        <img src="data:image/jpeg;base64,${p.img}" alt="" loading="lazy" />
        <span class="feed-name">${esc(p.name)}${p.me ? ' (du)' : ''}</span>
      </button>`;
  });
  html += '</div>';
  return html;
}

function photoOverlay() {
  const p = bigPhoto != null && cache.photos?.[bigPhoto];
  if (!p) return '';
  return `
    <div class="feed-big" data-action="feed-close">
      <img src="data:image/jpeg;base64,${p.img}" alt="" />
      <span>${esc(p.name)} · ${dayLabel(p.day)}</span>
    </div>`;
}

export function friendsView(state) {
  let body;
  if (!hasPass()) {
    body = `
      <section class="set-card">
        <h3>🔐 Erst das Gruppen-Passwort</h3>
        <p>Scoreboard und Fotos sind mit demselben Passwort geschützt wie der Kapselautomat. Gib es dort einmal ein – dann geht's hier los.</p>
        <a class="set-btn" href="#/kapseln">Zum Kapselautomaten</a>
      </section>`;
  } else if (!cache.members && cache.error) {
    body = `<p class="sb-empty">Keine Verbindung 😕 <button class="set-btn" data-action="sb-reload">Nochmal</button></p>`;
  } else if (!cache.members) {
    body = `<p class="sb-empty">Lade …</p><span data-friends-boot></span>`;
  } else {
    body = `
      ${board(state)}
      <label class="set-toggle">
        <input type="checkbox" data-action="share-score" ${state.shareScore !== false ? 'checked' : ''} />
        <span><strong>Im Scoreboard auftauchen</strong><br /><small>Name, Bild, Level und Punkte – sonst nichts.</small></span>
      </label>
      <h2 class="section-title section-gap">📸 Tagesfotos</h2>
      ${feed(state)}`;
  }
  return `
    ${photoOverlay()}
    <div class="tab-page">
      <header class="tab-head">
        <h1 class="page-title">Freunde</h1>
        <span class="tab-sub">Wer sammelt am meisten?</span>
      </header>
      ${koraBubble({ mood: 'wink', text: 'Alles hier ist verschlüsselt – nur ihr mit dem Passwort könnt es sehen 🤫' }, true)}
      ${body}
    </div>`;
}

// Nach dem Zeichnen: Daten holen, wenn nötig
export function hydrateFriends(root, render) {
  if (!root.querySelector('[data-friends-boot]') && !(location.hash === '#/freunde' && hasPass() && stale() && !cache.loading && cache.members)) return;
  refresh().then(render);
}

export function friendsAction(btn, { render }) {
  switch (btn.dataset.action) {
    case 'sb-mode':
      mode = btn.dataset.mode;
      render();
      return true;
    case 'sb-reload':
      cache.error = '';
      refresh().then(render);
      render();
      return true;
    case 'feed-open':
      bigPhoto = Number(btn.dataset.index);
      render();
      return true;
    case 'feed-close':
      bigPhoto = null;
      render();
      return true;
  }
  return false;
}
