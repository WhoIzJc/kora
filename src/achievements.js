// 🏆 Erfolge – schalten Titel frei, die man im Profil (und bei den Freunden) tragen kann.
// state.achv = { erfolgId: 'JJJJ-MM-TT' } – einmal freigeschaltet bleibt es für immer (auch nach Rückgängig).
// state.title = erfolgId des getragenen Titels (oder leer)
// state.feet  = ['fotoId:uid', …] – alle 🦶-Reaktionen, die je auf eigene Fotos kamen (Fotos verschwinden später)
//
// Balancing (Tokens ≈ Punkte, ein guter Tag ≈ 100):
//   leicht 30 🪙 (ein paar Tage) · mittel 80 🪙 (Wochen) · schwer 200 🪙 (Monate / sehr teuer)
import { dayKey, recentPoints } from './store.js';
import { activeCategories } from './categories.js';
import { levelInfo } from './level.js';
import { rankInfo, RANK_DAYS } from './rank.js';
import { SECRETS } from './secrets.js';
import { THEMES } from './themes.js';
import { BACKGROUNDS } from './events.js';
import { RINGS, BADGES } from './shop.js';
import { esc } from './util.js';

const TIERS = {
  leicht: { label: 'Leicht', reward: 30 },
  mittel: { label: 'Mittel', reward: 80 },
  schwer: { label: 'Schwer', reward: 200 },
};

// ---------------------------------------------------------------- Hilfen
const has = (list, id) => Array.isArray(list) && list.includes(id);

// Alle 💎 Specials im Shop (Farbschemata, Hintergründe, Kreis-Designs, Abzeichen)
// (erst beim Benutzen zusammenstellen – shop.js und cloud.js importieren sich gegenseitig)
let specials = null;
const SPECIALS = () => (specials ||= [
  ...THEMES.filter((t) => t.special).map((t) => ({ owns: (s) => has(s.themesOwned, t.id) })),
  ...BACKGROUNDS.filter((b) => b.special).map((b) => ({ owns: (s) => has(s.bgOwned, b.id) })),
  ...RINGS.filter((r) => r.special).map((r) => ({ owns: (s) => has(s.owned?.ring, r.id) })),
  ...BADGES.filter((b) => b.special).map((b) => ({ owns: (s) => has(s.owned?.badge, b.id) })),
]);
const specialsOwned = (s) => SPECIALS().filter((x) => x.owns(s)).length;

// Längste Serie aller Zeiten (Tage mit Punkten oder geretteten Tagen in Folge)
function bestStreak(s) {
  const days = new Set(Object.entries(s.history || {}).filter(([, p]) => Object.values(p || {}).some((v) => v > 0)).map(([k]) => k));
  for (const d of s.savedDays || []) days.add(d);
  let best = 0;
  for (const d of days) {
    const prev = new Date(d + 'T12:00');
    prev.setDate(prev.getDate() - 1);
    if (days.has(dayKey(prev))) continue; // nur am Anfang einer Serie zählen
    let n = 0;
    const x = new Date(d + 'T12:00');
    while (days.has(dayKey(x))) {
      n++;
      x.setDate(x.getDate() + 1);
    }
    best = Math.max(best, n);
  }
  return best;
}

// Bester Tag ohne Main-Quest-Etappen (aus den Einträgen der letzten 14 Tage)
function bestDayNoMain(s) {
  const per = {};
  for (const e of s.entries || []) if (!String(e.task || '').startsWith('main:')) per[e.day] = (per[e.day] || 0) + (e.points || 0);
  return Math.max(0, ...Object.values(per));
}

// Tag mit Punkten in allen Kategorien
function allroundDays(s) {
  const cats = activeCategories(s).map((c) => c.id);
  return Object.values(s.history || {}).some((p) => cats.every((c) => (p?.[c] || 0) > 0)) ? 1 : 0;
}

const questAt = (s, test) => ((s.entries || []).some((e) => test(new Date(e.t).getHours())) ? 1 : 0);
const points30 = (s) => Object.values(recentPoints(s, RANK_DAYS)).reduce((a, b) => a + b, 0);
const rankIdx = (s) => ['E', 'D', 'C', 'B', 'A', 'S', 'S+'].indexOf(rankInfo(points30(s)).rank.id);

// ---------------------------------------------------------------- Die 16 Erfolge
// value(state) → aktueller Fortschritt, goal → Ziel. title = freigeschalteter Titel.
export const ACHIEVEMENTS = [
  // leicht
  { id: 'allrounder', icon: '🎯', name: 'Allrounder', title: 'Allrounder', tier: 'leicht', goal: 1,
    text: 'An einem Tag in allen Kategorien Punkte sammeln', value: allroundDays },
  { id: 'frueh', icon: '🌅', name: 'Frühaufsteher', title: 'Frühaufsteher', tier: 'leicht', goal: 1,
    text: 'Eine Quest vor 7 Uhr morgens erledigen', value: (s) => questAt(s, (h) => h >= 4 && h < 7) },
  { id: 'eule', icon: '🦉', name: 'Nachteule', title: 'Nachteule', tier: 'leicht', goal: 1,
    text: 'Eine Quest zwischen 23 und 3 Uhr erledigen', value: (s) => questAt(s, (h) => h >= 23 || h < 3) },
  { id: 'serie7', icon: '🔥', name: 'Warmgelaufen', title: 'Durchstarter', tier: 'leicht', goal: 7,
    text: '7 Tage in Folge Punkte sammeln', value: bestStreak },
  { id: 'poet', icon: '📓', name: 'Liebes Tagebuch', title: 'Poet', tier: 'leicht', goal: 10,
    text: '10 Journal-Einträge schreiben', value: (s) => (s.journal || []).length },
  // mittel
  { id: 'serie30', icon: '💪', name: 'Eiserner Wille', title: 'Eiserner Wille', tier: 'mittel', goal: 30,
    text: '30 Tage in Folge Punkte sammeln', value: bestStreak },
  { id: 'paparazzo', icon: '📸', name: 'Paparazzo', title: 'Paparazzo', tier: 'mittel', goal: 30,
    text: '30 Tagesfotos machen', value: (s) => (s.photoDays || []).length },
  { id: 'sammler', icon: '🎰', name: 'Sammler', title: 'Sammler', tier: 'mittel', goal: 25,
    text: '25 verschiedene Kapseln besitzen', value: (s) => Object.values(s.capsules || {}).filter((n) => n > 0).length },
  { id: 'veteran', icon: '⭐', name: 'Veteran', title: 'Veteran', tier: 'mittel', goal: 25,
    text: 'Level 25 erreichen', value: (s) => levelInfo(s.totalPoints || 0).level },
  { id: 'spion', icon: '🕵️', name: 'Spion', title: 'Spion', tier: 'mittel', goal: SECRETS.length,
    text: 'Alle Geheimnisse finden', value: (s) => (s.secrets || []).filter((x) => SECRETS.includes(x)).length },
  { id: 'millionaer', icon: '💰', name: 'Millionär', title: 'Millionär', tier: 'mittel', goal: 1,
    text: 'Ein 💎 Special aus dem Shop besitzen', value: specialsOwned },
  { id: 'meister', icon: '🛡️', name: 'Meister', title: 'Meister', tier: 'mittel', goal: 1,
    text: 'Rang S erreichen (jeden Tag dein Ziel, 30 Tage lang)', value: (s) => (rankIdx(s) >= 5 ? 1 : 0) },
  // schwer
  { id: 'ueberflieger', icon: '🚀', name: 'Überflieger', title: 'Überflieger', tier: 'schwer', goal: 700,
    text: '700 Punkte an einem Tag – ohne Main Quests', value: bestDayNoMain },
  { id: 'marathon', icon: '🏃', name: 'Marathonläufer', title: 'Marathonläufer', tier: 'schwer', goal: 100,
    text: '100 Tage in Folge Punkte sammeln', value: bestStreak },
  { id: 'milliardaer', icon: '💎', name: 'Milliardär', title: 'Milliardär', tier: 'schwer', get goal() { return SPECIALS().length; },
    text: 'Alle 💎 Specials aus dem Shop besitzen', value: specialsOwned },
  { id: 'toes', icon: '🦶', name: 'Toe Sucker', title: 'Toe Sucker', tier: 'schwer', goal: 100,
    text: 'Insgesamt 100 🦶-Reaktionen auf deine Tagesfotos bekommen', value: (s) => (s.feet || []).length },
];

const byId = (id) => ACHIEVEMENTS.find((a) => a.id === id);
const unlocked = (s) => (s.achv && typeof s.achv === 'object' ? s.achv : {});

// Titel, den jemand trägt (nur echte Titel aus der Liste – auch für Freunde)
export const titleOf = (state) => (unlocked(state)[state.title] ? byId(state.title)?.title || '' : '');
export const validTitle = (t) => (ACHIEVEMENTS.some((a) => a.title === t) ? t : '');

// 🦶-Reaktionen merken (aus dem Postfach). Gibt true zurück, wenn neue dazukamen.
export function recordFeet(state, reactions) {
  const keys = new Set(state.feet || []);
  const before = keys.size;
  for (const r of reactions) if (r.emoji === '🦶' && r.photo && r.owner) keys.add(`${r.photo}:${r.owner}`);
  if (keys.size === before) return false;
  state.feet = [...keys].slice(0, 500);
  return true;
}

// Neue Erfolge freischalten → Liste der neuen (Tokens schon gutgeschrieben)
export function checkAchievements(state) {
  const got = { ...unlocked(state) };
  const fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (got[a.id]) continue;
    let v = 0;
    try {
      v = a.value(state);
    } catch {
      v = 0;
    }
    if (v >= a.goal) {
      got[a.id] = dayKey();
      state.tokens = (state.tokens || 0) + TIERS[a.tier].reward;
      fresh.push(a);
    }
  }
  if (fresh.length) {
    state.achv = got;
    if (!state.title) state.title = fresh[0].id; // erster Titel wird gleich getragen
  }
  return fresh;
}

export const achievementToast = (list) =>
  list
    .map((a) => `<strong>🏆 Erfolg: ${a.icon} ${esc(a.name)}!</strong> +${TIERS[a.tier].reward} 🪙 · Titel „${esc(a.title)}“ freigeschaltet`)
    .join('<br />');

// Titel tragen / ablegen
export function setTitle(state, id) {
  if (!id) {
    state.title = '';
    return 'Titel abgelegt';
  }
  if (!unlocked(state)[id]) return null;
  state.title = id;
  return `Du bist jetzt <strong>${esc(byId(id).title)}</strong> 🎖️`;
}

// ---------------------------------------------------------------- Ansicht (im Profil)
const fmt = (n) => n.toLocaleString('de-DE');

export function achievementsSection(state) {
  const got = unlocked(state);
  const count = ACHIEVEMENTS.filter((a) => got[a.id]).length;
  const cards = ACHIEVEMENTS.map((a) => {
    const done = !!got[a.id];
    let v = 0;
    try {
      v = done ? a.goal : Math.min(a.value(state), a.goal);
    } catch {
      v = 0;
    }
    const worn = state.title === a.id;
    const foot = done
      ? worn
        ? '<span class="achv-worn">🎖️ Getragen</span>'
        : `<button class="achv-wear" data-action="title-set" data-id="${a.id}">Titel tragen</button>`
      : a.goal > 1
        ? `<span class="achv-bar"><i style="width:${(v / a.goal) * 100}%"></i></span><small class="achv-num">${fmt(v)} / ${fmt(a.goal)}</small>`
        : '<small class="achv-num">Noch nicht geschafft</small>';
    return `
      <li class="achv-card is-${a.tier}${done ? ' is-done' : ''}${worn ? ' is-worn' : ''}">
        <span class="achv-icon" aria-hidden="true">${done ? a.icon : '🔒'}</span>
        <span class="achv-main">
          <strong>${esc(a.name)}</strong>
          <span class="achv-text">${esc(a.text)}</span>
          <span class="achv-title">Titel: „${esc(a.title)}“ · ${TIERS[a.tier].label} · +${TIERS[a.tier].reward} 🪙</span>
          ${foot}
        </span>
      </li>`;
  }).join('');
  return `
    <section class="achv" id="erfolge">
      <div class="achv-head">
        <h2 class="section-title">🏆 Erfolge</h2>
        <span class="achv-count">${count} / ${ACHIEVEMENTS.length}</span>
      </div>
      <p class="tab-sub">Jeder Erfolg schaltet einen Titel frei. Deinen Titel sehen auch deine Freunde.</p>
      ${titleOf(state) ? '<button class="achv-off" data-action="title-set" data-id="">Titel ablegen</button>' : ''}
      <ul class="achv-list">${cards}</ul>
    </section>`;
}
