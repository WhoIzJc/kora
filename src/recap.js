// 📽️ Jahresrückblick – „Dein Jahr“ mit Kora, als Story zum Durchtippen.
//
// Vom 20. Dezember bis 10. Januar gibt’s eine Karte auf der Startseite; wer ihn anschaut,
// bekommt das Abzeichen „Jahrgang JJJJ“.
// Immer abrufbar über Profil → Statistik.
import { dayKey } from './store.js';
import { categories } from './categories.js';
import { levelInfo } from './level.js';
import { activeDay } from './streak.js';
import { loadPhoto } from './photos.js';
import { esc } from './util.js';
import { dayTotal, daysBetween, longDate, streaksIn, topTasks, firstDay, fmt } from './stats.js';
import { SECRETS } from './secrets.js';
import { CHATS } from './content-chats.js';

const BASE = import.meta.env.BASE_URL;
const img = (m) => `${BASE}kora/${m}.webp`;
export const YEAR_BADGES = { 2026: 'jahrgang2026' }; // Abzeichen fürs Anschauen des Jahresrückblicks

// ---------------------------------------------------------------- Zeiträume
export function yearRange(year) {
  const today = dayKey();
  const to = `${year}-12-31`;
  return { kind: 'year', year, from: `${year}-01-01`, to: to < today ? to : today, key: `y-${year}` };
}

// Quests pro Jahr zählen (taskCount zählt für immer): am Jahresanfang den Stand merken.
// Ganz am Anfang (noch kein Stand) zählt alles fürs aktuelle Jahr; beim Jahreswechsel wird das alte Jahr festgehalten.
export function ensureYearBase(state) {
  const y = new Date().getFullYear();
  const now = state.taskCount || {};
  if (!state.yearBase) {
    state.yearBase = { year: y, counts: {} };
    return true;
  }
  if (state.yearBase.year === y) return false;
  const old = state.yearBase;
  state.yearPrev = { year: old.year, counts: Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v - (old.counts?.[k] || 0)])) };
  state.yearBase = { year: y, counts: { ...now } };
  return true;
}
function yearCounts(state, year) {
  const now = state.taskCount || {};
  if (state.yearPrev?.year === year) return state.yearPrev.counts;
  if (state.yearBase?.year === year) return Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v - (state.yearBase.counts?.[k] || 0)]));
  return now;
}

// ---------------------------------------------------------------- Zahlen
export function recapData(state, range) {
  const days = daysBetween(range.from, range.to);
  const goal = state.dailyGoal || 100;
  const byCat = Object.fromEntries(categories.map((c) => [c.id, 0]));
  let total = 0;
  let best = null;
  for (const k of days) {
    const p = dayTotal(state, k);
    total += p;
    for (const c of categories) byCat[c.id] += Math.max(0, state.history?.[k]?.[c.id] || 0);
    if (p > 0 && (!best || p > best.p)) best = { k, p };
  }
  const active = days.filter((k) => activeDay(state, k)).length;
  const goalDays = days.filter((k) => dayTotal(state, k) >= goal).length;
  const { best: streak } = streaksIn(state, days);
  const inRange = (k) => k >= range.from && k <= range.to;
  const counts = yearCounts(state, range.year);
  return {
    days,
    total,
    byCat,
    active,
    goalDays,
    best,
    streak,
    tops: topTasks(counts, 3),
    journal: (state.journal || []).filter((j) => inRange(j.day)).length,
    photos: (state.photoDays || []).filter(inRange).sort(),
    qotd: Object.keys(state.qotd || {}).filter((k) => inRange(k.slice(0, 10))).length,
  };
}

// ---------------------------------------------------------------- Folien
const BGS = [
  'linear-gradient(160deg, #3a2a6b, #14102b)',
  'linear-gradient(160deg, #0f5c4d, #08221d)',
  'linear-gradient(160deg, #7a2e4f, #220c18)',
  'linear-gradient(160deg, #1f4f8a, #0a1a30)',
  'linear-gradient(160deg, #8a5a1f, #2a1808)',
  'linear-gradient(160deg, #2f6b2a, #0c200b)',
  'linear-gradient(160deg, #5b2a7a, #1a0c24)',
  'linear-gradient(160deg, #8a2f2f, #260c0c)',
  'linear-gradient(160deg, #24626b, #091d20)',
];
const kora = (m, cls = '') => `<img class="rc-kora ${cls}" src="${img(m)}" alt="" />`;
const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : many}`;

function yearSlides(state, r, d) {
  const name = esc((state.name || '').trim());
  const first = firstDay(state);
  const newbie = first > r.from; // erst im Laufe des Jahres dazugekommen
  const top = categories.map((c) => ({ ...c, p: d.byCat[c.id] })).sort((a, b) => b.p - a.p);
  const maxCat = Math.max(1, top[0].p);
  const lvl = levelInfo(state.totalPoints).level;
  const caps = Object.values(state.capsules || {}).filter((n) => n > 0).length;
  const achv = Object.values(state.achv || {}).filter((k) => String(k).startsWith(String(r.year))).length;
  const bests = Object.entries(state.gameBests || {});
  const s = [];
  s.push(`${kora('starry', 'is-big')}
    <small class="rc-kicker">Jahresrückblick</small>
    <h2 class="rc-year">${r.year}</h2>
    <p>${newbie ? `Wir kennen uns erst seit dem ${longDate(first)} – aber schau mal, was in ${plural(daysBetween(first, r.to).length, 'Tag', 'Tagen')} alles passiert ist${name ? `, ${name}` : ''}!` : `${name ? `${name}, w` : 'W'}as für ein Jahr! Lass uns zurückschauen 🎆`}</p>`);
  s.push(`<small class="rc-kicker">${r.year} gesammelt</small>
    <div class="rc-big">${fmt(d.total)}</div><p class="rc-unit">Punkte</p>
    <p>Damit bist du jetzt <strong>Level ${lvl}</strong> ⭐</p>`);
  s.push(`<small class="rc-kicker">Dabei gewesen</small>
    <div class="rc-big">${fmt(d.active)}</div><p class="rc-unit">${d.active === 1 ? 'Tag' : 'Tage'}</p>
    <p>🎯 ${d.goalDays}× Tagesziel · 🔥 längste Serie: ${plural(d.streak, 'Tag', 'Tage')}</p>`);
  if (d.total > 0) {
    s.push(`<small class="rc-kicker">Dein Jahr in Kategorien</small>
      <div class="rc-emoji">${top[0].icon}</div><h2>${top[0].name}</h2>
      <div class="rc-cats">${top.map((c) => `<div><span>${c.icon}</span><i style="width:${(c.p / maxCat) * 100}%;background:${c.color}"></i><small>${fmt(c.p)}</small></div>`).join('')}</div>`);
  }
  if (d.best) {
    s.push(`<small class="rc-kicker">Dein bester Tag ${r.year}</small>
      <div class="rc-emoji">🏆</div><h2>${longDate(d.best.k)}</h2>
      <p><strong>${fmt(d.best.p)} Punkte</strong> an einem Tag. Legendär 👑</p>`);
  }
  if (d.tops.length) {
    s.push(`<small class="rc-kicker">Deine Lieblings-Quests</small>
      <ol class="rc-list">${d.tops.map(([l, n], i) => `<li><span>${['🥇', '🥈', '🥉'][i]}</span>${esc(l)}<strong>${n}×</strong></li>`).join('')}</ol>`);
  }
  s.push(`<small class="rc-kicker">Gesammelt & erlebt</small>
    ${d.photos.length ? `<div class="rc-photos">${d.photos.slice(-3).map((k) => `<img data-rc-photo="${k}" alt="" />`).join('')}</div>` : '<div class="rc-emoji">🎁</div>'}
    <ul class="rc-facts">
      <li>📸 ${plural(d.photos.length, 'Tagesfoto', 'Tagesfotos')}</li>
      <li>📓 ${plural(d.journal, 'Journal-Eintrag', 'Journal-Einträge')}</li>
      <li>🎰 ${plural(caps, 'Kapsel', 'verschiedene Kapseln')}</li>
      <li>🏆 ${plural(achv, 'Erfolg', 'Erfolge')} freigeschaltet</li>
      <li>🕵️ ${(state.secrets || []).filter((x) => SECRETS.includes(x)).length} von ${SECRETS.length} Geheimnissen</li>
    </ul>`);
  if (bests.length) {
    s.push(`<small class="rc-kicker">Spiele-Rekorde</small><div class="rc-emoji">🎮</div>
      <ul class="rc-facts">${bests.map(([id, v]) => `<li>${{ berries: '🍓 Beerenjagd', memory: '🃏 Memory', hopper: '🦘 Hüpfrennen', gulls: '🐦 Möwen-Alarm', stack: '🥞 Pfannkuchen-Turm', space: '🚀 Kora im All' }[id] || '🎮'}: <strong>${fmt(v)}</strong></li>`).join('')}</ul>`);
  }
  s.push(`<small class="rc-kicker">Du & ich</small>${kora('love')}
    <ul class="rc-facts">
      <li>💬 ${(state.chatsSeen || []).length} von ${CHATS.length} Gesprächen</li>
      <li>❓ ${plural(d.qotd, 'Frage', 'Fragen')} des Tages beantwortet</li>
      ${state.fortunes ? `<li>🥠 ${plural(state.fortunes, 'Glückskeks', 'Glückskekse')} geknackt</li>` : ''}
      ${state.breaths ? `<li>🧘 ${state.breaths}× zusammen durchgeatmet</li>` : ''}
    </ul>`);
  s.push(`${kora('jump', 'is-big')}
    <h2>Auf ${r.year + 1}! 🥂</h2>
    ${YEAR_BADGES[r.year] ? `<p>Danke für jeden einzelnen Tag ${r.year}. Ich hab hier ein kleines Andenken für dich:</p>
    <p class="rc-gift">🎇 Abzeichen „Jahrgang ${r.year}“</p>` : `<p>Danke für jeden einzelnen Tag ${r.year}. Ich freu mich auf alles, was kommt 💛</p>`}
    <button class="set-btn rc-done" data-rc="close">Danke, Kora 💛</button>`);
  return s;
}

// ---------------------------------------------------------------- Anzeigen
let el = null;
let urls = [];
export function openRecap(state, range, { onSeen } = {}) {
  if (el) return;
  const d = recapData(state, range);
  const slides = yearSlides(state, range, d);
  let i = 0;
  el = document.createElement('div');
  el.className = 'recap';
  el.innerHTML = `
    <div class="rc-bars">${slides.map(() => '<i><b></b></i>').join('')}</div>
    <button class="rc-x" data-rc="close" aria-label="Schließen">×</button>
    <div class="rc-stage"></div>`;
  document.body.appendChild(el);
  document.body.classList.add('recap-open');
  const stage = el.querySelector('.rc-stage');
  const show = (n) => {
    i = Math.max(0, Math.min(slides.length - 1, n));
    el.style.background = BGS[i % BGS.length];
    stage.innerHTML = `<div class="rc-slide">${slides[i]}</div>`;
    el.querySelectorAll('.rc-bars i').forEach((b, k) => b.classList.toggle('is-done', k <= i));
    for (const im of stage.querySelectorAll('[data-rc-photo]')) {
      loadPhoto(im.dataset.rcPhoto)
        .then((blob) => {
          if (!blob) return im.remove();
          const u = URL.createObjectURL(blob);
          urls.push(u);
          im.src = u;
        })
        .catch(() => im.remove());
    }
    if (i === slides.length - 1) onSeen?.();
  };
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-rc="close"]')) return closeRecap();
    if (e.target.closest('button')) return;
    const left = e.clientX < innerWidth * 0.33;
    show(i + (left ? -1 : 1));
  });
  show(0);
}

export function closeRecap() {
  el?.remove();
  el = null;
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls = [];
  document.body.classList.remove('recap-open');
}

// ---------------------------------------------------------------- Karte auf der Startseite
export function recapDue(state) {
  const now = new Date();
  const seen = state.recapSeen || [];
  // 🎆 Jahresrückblick: 20. Dezember bis 10. Januar
  const m = now.getMonth();
  const d = now.getDate();
  if ((m === 11 && d >= 20) || (m === 0 && d <= 10)) {
    const r = yearRange(m === 0 ? now.getFullYear() - 1 : now.getFullYear());
    if (!seen.includes(r.key) && firstDay(state) <= r.to && Object.keys(state.history || {}).some((k) => k >= r.from && k <= r.to && dayTotal(state, k) > 0)) return r;
  }
  return null;
}

export function recapCard(state) {
  const r = recapDue(state);
  if (!r) return '';
  return `
    <button class="recap-card is-year" data-action="recap-open" data-year="${r.year}">
      <span class="recap-card-icon">🎆</span>
      <span><strong>Dein Jahr ${r.year} mit Kora</strong><small>Dein Jahresrückblick ist da – mit Andenken 🎇</small></span>
      <span class="recap-card-go">›</span>
    </button>`;
}
