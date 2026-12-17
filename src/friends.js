import { validBadge } from './shop.js';
import { validTitle } from './achievements.js';
import { showGarfInProfile, profileGarfHtml } from './garf-pet.js';
import { showMjInProfile, profileMjHtml } from './mj-profile.js';
// Freunde-Seite: Scoreboard + Tagesfotos der anderen
import { cache, refresh, stale, hasPass, PHOTO_DAYS, REACTIONS, react, photoImage, loadPhotoImage, weekPoints, summaryWeekStart } from './cloud.js';
import { loadState, saveState } from './store.js';
import { confetti } from './fx.js';
import { notifyReaction } from './push.js';
import { koraBubble } from './kora.js';
import { presetAvatar, availableQuests } from './profiles.js';
import { bond } from './group.js';
import { dayKey } from './store.js';
import { esc } from './util.js';
import { categories } from './categories.js';
import { RANKS } from './rank.js';
import { radar, shield } from './profile.js';
import { capsuleThumb, favsOf, FAV_MAX } from './capsules.js';

let mode = 'week'; // 'week' | 'total' | 'streak'
let bigPhoto = null; // Index im Feed, das gerade groß angezeigt wird
let openProfile = null; // id des Mitglieds, dessen Profil offen ist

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
        <li class="sb-row ${m.me ? 'is-me' : ''}" data-action="sb-profile" data-id="${esc(String(m.id))}" role="button" tabindex="0">
          <span class="sb-rank">${v > 0 && i < 3 ? MEDALS[i] : i + 1}</span>
          ${avatar(m, 40)}
          <span class="sb-main">
            <strong>${esc(m.name)}${validBadge(m.badge) ? ` <span class="name-badge">${validBadge(m.badge)}</span>` : ''}${m.me ? ' <em>(du)</em>' : ''}</strong>
            <span class="sb-sub">${validTitle(m.title) ? `<span class="name-title">🎖️ ${esc(validTitle(m.title))}</span> · ` : ''}Level ${m.level} · 🔥 ${m.streak} · heute ${fmt(m.today)} P</span>
          </span>
          <span class="sb-val"><strong>${fmt(v)}</strong> ${M.unit}<span class="sb-more">›</span></span>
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

// ---------- 🤝 Team-Wochenziel ----------
// Alle Punkte dieser Woche zusammen (Mo–So). Aktiv = in den letzten 14 Tagen in der App, mindestens 2 Personen.
// Wird mit jeder Person schwerer (nicht nur mehr Punkte insgesamt, sondern auch mehr pro Kopf):
//   pro Person = 100 P × (4 + 0,25 × (Personen − 2)) gute Tage
//   2 Leute → 800 P · 6 Leute → 3.000 P · 10 Leute → 6.000 P
// Und: Mindestens die Hälfte muss mitmachen (je ≥ TEAM_MIN P) – eine Person allein kann’s nicht tragen.
// Geschafft → jeder holt sich einmal pro Woche den Bonus ab (außerhalb vom Tages-Limit, wie Geschenke).
// Bonus wächst mit: 30 + 5 pro Person (6 Leute → 60 🪙).
const TEAM_DAYS = 4;
const TEAM_STEP = 0.25; // zusätzliche gute Tage pro Kopf je weitere Person
const TEAM_MIN = 100; // so viel muss jemand diese Woche haben, um als „dabei“ zu zählen
export const teamGoal = (n) => Math.round((n * 100 * (TEAM_DAYS + TEAM_STEP * (n - 2))) / 50) * 50;
export const teamReward = (n) => 30 + 5 * n;
const TEAM_COLORS = ['#f08c3a', '#4dabf7', '#51cf66', '#f06595', '#9775fa', '#fcc419', '#20c997', '#ff8787'];

export function teamWeek(state) {
  const fresh = (m) => !m.updated || Date.now() - Date.parse(m.updated) < 14 * 864e5;
  const others = (cache.members || []).filter((m) => !m.me && fresh(m));
  const parts = [{ name: state.name.trim() || 'Du', me: true, week: weekPoints(state) }, ...others.map((m) => ({ name: m.name, week: num(m.week, 1e6) }))];
  const sum = parts.reduce((a, p) => a + p.week, 0);
  const n = Math.max(2, parts.length);
  const goal = teamGoal(n);
  const active = parts.filter((p) => p.week >= TEAM_MIN).length;
  const need = Math.ceil(n / 2);
  return {
    parts: parts.sort((a, b) => b.week - a.week),
    sum,
    goal,
    active,
    need,
    reward: teamReward(n),
    done: sum >= goal && active >= need,
    claimed: state.teamClaim === summaryWeekStart(),
  };
}

export function teamCard(state) {
  const t = teamWeek(state);
  const pct = Math.min(100, Math.round((t.sum / t.goal) * 100));
  const left = 7 - ((new Date().getDay() + 6) % 7); // Tage inkl. heute
  const segs = t.parts
    .filter((p) => p.week > 0)
    .map((p, i) => `<i style="width:${(p.week / Math.max(t.sum, t.goal)) * 100}%;background:${TEAM_COLORS[i % TEAM_COLORS.length]}" title="${esc(p.name)}"></i>`)
    .join('');
  const chips = t.parts
    .filter((p) => p.week > 0)
    .map((p, i) => `<span class="team-chip${p.me ? ' is-me' : ''}"><b style="background:${TEAM_COLORS[i % TEAM_COLORS.length]}"></b>${esc(p.name)} ${fmt(p.week)}</span>`)
    .join('');
  const foot = t.done
    ? t.claimed
      ? '<p class="team-note">✅ Bonus abgeholt – starkes Team! 💪</p>'
      : `<button class="set-btn team-claim" data-action="team-claim">🎁 ${t.reward} Tokens Team-Bonus abholen</button>`
    : `<p class="team-note">${t.sum < t.goal ? `Noch ${fmt(t.goal - t.sum)} P` : 'Punkte reichen!'}${t.active < t.need ? ` · noch ${t.need - t.active} ${t.need - t.active === 1 ? 'Person muss' : 'Leute müssen'} mitmachen (je ${TEAM_MIN} P)` : ''} ${left > 1 ? `– ${left} Tage Zeit` : '– bis heute Nacht'}. Dann bekommt jeder ${t.reward} 🪙</p>`;
  return `
    <section class="set-card team-card${t.done ? ' is-done' : ''}">
      <div class="team-head">
        <span class="team-icon">${t.done ? '🏆' : '🤝'}</span>
        <span><strong>Team-Wochenziel</strong><small>Alle zusammen · ${fmt(t.sum)} / ${fmt(t.goal)} P · ${t.active}/${t.need} dabei</small></span>
        <span class="team-pct">${pct} %</span>
      </div>
      <div class="team-bar">${segs}</div>
      ${chips ? `<div class="team-chips">${chips}</div>` : ''}
      ${foot}
    </section>`;
}

export function claimTeam() {
  const s = loadState();
  const t = teamWeek(s);
  if (!t.done || t.claimed) return 0;
  s.teamClaim = summaryWeekStart();
  s.teamClaims = (s.teamClaims || 0) + 1;
  s.tokens = (s.tokens || 0) + t.reward;
  saveState(s);
  confetti({ count: 160 });
  return t.reward;
}

// ---------- Profil eines Mitglieds (Daten kommen aus der Gruppe → alles prüfen) ----------
const num = (n, max = 1e9) => Math.max(0, Math.min(max, Math.floor(Number(n) || 0)));

// Wie stehst du zu dieser Person? + offene Duo-Quests mit ihr
function bondHtml(state, m) {
  const b = bond(state.name, m.name);
  const duos = availableQuests(state).filter((q) => q.with && q.with === String(m.name || '').trim().toLowerCase());
  if (!b && !duos.length) return '';
  return `<div class="prof-bond">
      ${b ? `<span class="prof-bond-tag">${b.icon} ${esc(b.label)}</span>` : ''}
      ${duos.length ? `<a class="prof-duos" href="#/quests" data-action="sb-profile-close">👯 ${duos.length === 1 ? 'Eine Duo-Quest' : `${duos.length} Duo-Quests`} mit ${esc(m.name)} offen ›</a>` : ''}
    </div>`;
}

function profileOverlay(state) {
  const m = openProfile != null && cache.members?.find((x) => String(x.id) === openProfile);
  if (!m) return '';
  const rank = RANKS.find((r) => r.id === m.rank) || RANKS[0];
  const hasStats = m.stats && typeof m.stats === 'object';
  const values = categories.map((c) => ({ label: c.short, color: c.color, value: num(m.stats?.[c.id], 100) }));
  const favIds = (m.me ? favsOf(state) : Array.isArray(m.favs) ? m.favs : []).filter((id) => typeof id === 'string').slice(0, FAV_MAX);
  const favs = favIds.map(capsuleThumb).filter(Boolean);
  const tiles = [
    ['⭐', 'Level', num(m.level, 999)],
    ['🏆', 'Gesamt', `${fmt(num(m.total))} P`],
    ['📅', 'Diese Woche', `${fmt(num(m.week))} P`],
    ['🔥', 'Serie', `${num(m.streak, 99999)} Tage`],
    ['🗂️', 'Kapseln', num(m.capsules, 9999)],
    m.days != null ? ['🌱', 'Aktive Tage', num(m.days, 99999)] : ['☀️', 'Heute', `${fmt(num(m.today))} P`],
  ];
  return `
    <div class="prof-overlay" data-action="sb-profile-close">
      <section class="prof-card" style="--rank:${rank.color}">
        <button class="prof-x" data-action="sb-profile-close" aria-label="Schließen">✕</button>
        <div class="prof-head">
          ${avatar(m, 76)}
          <div>
            <h2>${esc(m.name)}${validBadge(m.badge) ? ` <span class="name-badge">${validBadge(m.badge)}</span>` : ''}${m.me ? ' <em>(du)</em>' : ''}</h2>
            ${validTitle(m.title) ? `<span class="name-title">🎖️ ${esc(validTitle(m.title))}</span>` : ''}
            ${m.rank ? `<span class="prof-rank">${shield(rank)} Rang ${rank.id} · ${esc(rank.name)}</span>` : `<span class="prof-rank">Level ${num(m.level, 999)}</span>`}
          </div>
        </div>
        ${m.me ? '' : bondHtml(state, m)}
        ${showGarfInProfile(m, state) ? profileGarfHtml() : ''}
        ${showMjInProfile(m, state) ? profileMjHtml() : ''}
        <div class="prof-tiles">${tiles.map(([i, l, v]) => `<span><small>${i} ${l}</small><strong>${v}</strong></span>`).join('')}</div>
        <h3 class="prof-sub">★ Lieblings-Kapseln</h3>
        ${
          favs.length
            ? `<div class="prof-favs" data-capsule-need>${favs.join('')}</div>`
            : `<p class="prof-empty">${m.me ? 'Noch keine Favoriten – tippe im Shop in deiner Sammlung auf ein Bild und dann auf „☆ Als Favorit“.' : 'Noch keine Favoriten ausgesucht.'}</p>`
        }
        ${hasStats ? `<h3 class="prof-sub">Stats</h3>${radar(values)}` : ''}
        ${!m.me && m.favs === undefined ? '<p class="prof-empty">Mehr Infos erscheinen, sobald die App bei ' + esc(m.name) + ' aktualisiert ist.</p>' : ''}
      </section>
    </div>`;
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
        ${imgTag(p)}
        ${reactionChips(p)}
        <span class="feed-name">${esc(p.name)}${p.me ? ' (du)' : ''}</span>
      </button>`;
  });
  html += '</div>';
  return html;
}

// Bild kommt entschlüsselt aus dem Speicher – sonst Platzhalter, der nachgeladen wird
function imgTag(p) {
  const d = photoImage(p.id);
  return d?.img && /^[A-Za-z0-9+/=]+$/.test(d.img)
    ? `<img src="data:image/jpeg;base64,${d.img}" alt="" />`
    : `<span class="feed-load" data-feed-img="${p.id}">📸</span>`;
}

function reactionChips(p) {
  if (!p.reactions.length) return '';
  const counts = {};
  for (const r of p.reactions) counts[r.emoji] = (counts[r.emoji] || 0) + 1;
  return `<span class="feed-reacts">${Object.entries(counts)
    .map(([e, n]) => `<span>${e}${n > 1 ? n : ''}</span>`)
    .join('')}</span>`;
}

function photoOverlay() {
  const p = bigPhoto != null && cache.photos?.[bigPhoto];
  if (!p) return '';
  const mine = p.reactions.find((r) => r.me)?.emoji;
  const who = p.reactions.map((r) => `${r.emoji} ${esc(r.name)}${r.me ? ' (du)' : ''}`).join(' · ');
  return `
    <div class="feed-big" data-action="feed-close">
      ${imgTag(p)}
      <span>${esc(p.name)} · ${dayLabel(p.day)}</span>
      ${
        p.me
          ? ''
          : `<div class="react-bar">${REACTIONS.map(
              (e) => `<button class="react-btn ${e === mine ? 'is-on' : ''}" data-action="feed-react" data-emoji="${e}" aria-label="Reagieren mit ${e}">${e}</button>`
            ).join('')}</div>`
      }
      ${who ? `<small class="react-who">${who}</small>` : p.me ? '<small class="react-who">Noch keine Reaktionen</small>' : ''}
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
      ${teamCard(state)}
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
    ${profileOverlay(state)}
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
let imgRender = null;
export function hydrateFriends(root, render) {
  // Fehlende Fotos nachladen (ein Neuzeichnen, wenn ein paar fertig sind)
  const waiting = [...root.querySelectorAll('[data-feed-img]')].map((el) => Number(el.dataset.feedImg));
  if (waiting.length) {
    Promise.all(waiting.map((id) => loadPhotoImage(id).catch(() => null))).then(() => {
      clearTimeout(imgRender);
      imgRender = setTimeout(render, 50);
    });
  }
  if (!root.querySelector('[data-friends-boot]') && !(location.hash === '#/freunde' && hasPass() && stale() && !cache.loading && cache.members)) return;
  refresh().then(render);
}

export function friendsAction(btn, { render }) {
  switch (btn.dataset.action) {
    case 'sb-profile':
      openProfile = btn.dataset.id;
      render();
      return true;
    case 'sb-profile-close':
      openProfile = null;
      render();
      return true;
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
    case 'feed-react': {
      const p = cache.photos?.[bigPhoto];
      if (!p) return true;
      const st = loadState();
      react(st, p.id, btn.dataset.emoji)
        .then((emoji) => {
          if (emoji) notifyReaction(p.id, st.name.trim(), emoji);
          render();
        })
        .catch(() => {});
      return true;
    }
  }
  return false;
}
