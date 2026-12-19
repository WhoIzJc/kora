// 🏆 Erfolge – schalten Titel frei, die man im Profil (und bei den Freunden) tragen kann.
// state.achv = { erfolgId: 'JJJJ-MM-TT' } – einmal freigeschaltet bleibt es für immer (auch nach Rückgängig).
// state.title = erfolgId des getragenen Titels (oder leer)
// state.feet  = ['fotoId:uid', …] – alle 🦶-Reaktionen, die je auf eigene Fotos kamen (Fotos verschwinden später)
// state.hearts = ['fotoId:uid', …] – dasselbe für ❤️
// state.taskCount = { questId: Anzahl } – wie oft jede Quest insgesamt erledigt wurde (store.js)
//
// „Nur für euch“-Erfolge (for: [...]) sieht nur, zu wem sie passen. Die Titel sehen trotzdem alle.
// Bewusst nicht zu leicht: meist 2–4 Monate dranbleiben.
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
import { profileFor, oneTimeQuests, activeDays } from './profiles.js';
import { STORIES } from './content-fun.js';
import { resolutionsDone } from './newyear.js';

const TIERS = {
  leicht: { label: 'Leicht', reward: 30 },
  mittel: { label: 'Mittel', reward: 80 },
  schwer: { label: 'Schwer', reward: 200 },
  geschenk: { label: 'Geschenk von Kora', reward: 400 },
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

const count = (s, ...ids) => ids.reduce((n, id) => n + (s.taskCount?.[id] || 0), 0);
const countPrefix = (s, pre) => Object.entries(s.taskCount || {}).reduce((n, [k, v]) => n + (k.startsWith(pre) ? v : 0), 0);
const ABI = ['abi-lernen', 'hausaufgaben', 'karteikarten', 'altabi', 'zusammenfassung'];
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
  // 1.0
  { id: 'zen', icon: '🧘', name: 'Zen-Quokka', title: 'Zen-Quokka', tier: 'leicht', goal: 10,
    text: '10× mit Kora durchatmen', value: (s) => s.breaths || 0 },
  { id: 'glueckskeks', icon: '🥠', name: 'Glückskeks-Knacker', title: 'Glückspilz', tier: 'leicht', goal: 7,
    text: '7 Glückskekse knacken (einer pro Tag)', value: (s) => s.fortunes || 0 },
  { id: 'entscheider', icon: '🤔', name: 'Entscheidungsfreudig', title: 'Entscheider', tier: 'leicht', goal: 25,
    text: '25× „Würdest du eher …?“ beantworten', value: (s) => s.wyrCount || 0 },
  { id: 'pfannkuchen', icon: '🥞', name: 'Pfannkuchen-Bäcker', title: 'Pfannkuchen-Bäcker', tier: 'leicht', goal: 15,
    text: 'Einen Turm aus 15 Pfannkuchen stapeln', value: (s) => s.gameBests?.stack || 0 },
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
  // 1.0
  { id: 'geschichten', icon: '🌙', name: 'Gute-Nacht-Fan', title: 'Träumer', tier: 'mittel', get goal() { return STORIES.length; },
    text: 'Alle Gute-Nacht-Geschichten von Kora hören', value: (s) => (s.storiesHeard || []).length },
  { id: 'vorsatz', icon: '🎯', name: 'Vorsatz-Profi', title: 'Vorsatz-Profi', tier: 'mittel', goal: 1,
    text: 'Einen Vorsatz schaffen und bei Kora abhaken', value: resolutionsDone },
  { id: 'teamplayer', icon: '🤝', name: 'Teamplayer', title: 'Teamplayer', tier: 'mittel', goal: 4,
    text: '4× das Team-Wochenziel schaffen und den Bonus abholen', value: (s) => s.teamClaims || 0 },
  // schwer
  { id: 'ueberflieger', icon: '🚀', name: 'Überflieger', title: 'Überflieger', tier: 'schwer', goal: 700,
    text: '700 Punkte an einem Tag – ohne Main Quests', value: bestDayNoMain },
  { id: 'marathon', icon: '🏃', name: 'Marathonläufer', title: 'Marathonläufer', tier: 'schwer', goal: 100,
    text: '100 Tage in Folge Punkte sammeln', value: bestStreak },
  { id: 'milliardaer', icon: '💎', name: 'Milliardär', title: 'Milliardär', tier: 'schwer', get goal() { return SPECIALS().length; },
    text: 'Alle 💎 Specials aus dem Shop besitzen', value: specialsOwned },
  { id: 'toes', icon: '🦶', name: 'Toe Sucker', title: 'Toe Sucker', tier: 'schwer', goal: 100,
    text: 'Insgesamt 100 🦶-Reaktionen auf deine Tagesfotos bekommen', value: (s) => (s.feet || []).length },
  { id: 'plaudertasche', icon: '💬', name: 'Plaudertasche', title: 'Plaudertasche', tier: 'schwer', goal: 50,
    text: '50 Gespräche mit Kora hören („Erzähl mir was“)', value: (s) => (s.chatsSeen || []).length },
  // 🎉 Geschenk zu 1.0 (bekommt jeder – auch wer später dazukommt)
  { id: 'eins', icon: '🎉', name: 'Von Anfang an', title: 'Kora-Pionier', tier: 'geschenk', goal: 1,
    text: 'Beim großen Kora-1.0-Update dabei gewesen', value: (s) => (s.v1 ? 1 : 0) },

  // ⭐ Nur für euch
  { id: 'erzmagier', icon: '🪄', name: 'Erzmagier', title: 'Erzmagier der Zauberküche', tier: 'schwer', goal: 60, for: ['uli'],
    text: '60 Schichten in der Zauberküche überleben', value: (s) => count(s, 'zauberkueche') },
  { id: 'geisterjaeger', icon: '👻', name: 'Geisterjäger', title: 'Geisterjäger', tier: 'schwer', goal: 40, for: ['uli'],
    text: '40× an der Bachelorarbeit sitzen – bis der Geist von „Kapitel 1“ Ruhe gibt', value: (s) => count(s, 'bachelorarbeit') },
  { id: 'gritt', icon: '☕', name: 'Käffchen-Profi', title: 'Gritts Liebling', tier: 'mittel', goal: 30, for: ['uli'],
    text: '30 Käffchen mit Gritt', value: (s) => count(s, 'gritt-kaffee') },
  { id: 'rockstar', icon: '🎸', name: 'Rockstar', title: 'Rockstar', tier: 'schwer', goal: 75, for: ['jesse'],
    text: '75× Gitarre, E-Gitarre oder Klavier üben', value: (s) => count(s, 'gitarre', 'egitarre', 'klavier') },
  { id: 'architekt', icon: '🦘', name: 'Koras Erschaffer', title: 'Kora-Architekt', tier: 'schwer', goal: 50, for: ['jesse'],
    text: '50× an Kora arbeiten (danke! 💛)', value: (s) => count(s, 'an-kora') },
  { id: 'philosoph', icon: '🗿', name: 'Der Große Philosoph', title: 'Großer Philosoph', tier: 'schwer', goal: 60, for: ['laurin'],
    text: '60× philosophieren. Du weißt schon.', value: (s) => count(s, 'philosoph') },
  { id: 'skizzen', icon: '✏️', name: 'Skizzenmeister', title: 'Skizzenmeister', tier: 'schwer', goal: 60, for: ['laurin'],
    text: '60× skizzieren', value: (s) => count(s, 'skizze') },
  { id: 'netz', icon: '🏐', name: 'Ass am Netz', title: 'Ass am Netz', tier: 'schwer', goal: 80, for: ['alina'],
    text: '80× Volleyball, Aufschläge, Wand-Training oder Sprungkraft', value: (s) => count(s, 'volleyball', 'aufschlag', 'wandpass', 'sprungkraft') },
  { id: 'bastel', icon: '✂️', name: 'Bastel-Genie', title: 'Bastel-Genie', tier: 'schwer', goal: 50, for: ['charly'],
    text: '50× basteln', value: (s) => count(s, 'basteln') },
  { id: 'abi', icon: '🎓', name: 'Abi-Endgegner', title: 'Abi-Endgegner', tier: 'schwer', goal: 150, for: ['alina', 'charly'],
    text: '150× fürs Abi lernen, Hausaufgaben, Karteikarten, Altabis oder Zusammenfassungen', value: (s) => count(s, ...ABI) },
  { id: 'onair', icon: '🔴', name: 'Back on Air', title: 'Comeback-Queen', tier: 'schwer', goal: 25, for: ['rebecca'],
    text: '25× streamen seit dem Comeback', value: (s) => count(s, 'stream') },
  { id: 'vape-frei', icon: '🌬️', name: 'Frische Luft', title: 'Vape-frei', tier: 'schwer', goal: 60, for: ['maggie', 'charly'],
    text: '60 vape-freie Tage abhaken', value: (s) => count(s, 'vape-frei') },
  { id: 'rauchfrei', icon: '🚭', name: 'Rauchfrei-Queen', title: 'Rauchfrei', tier: 'schwer', goal: 100, for: ['maggie'],
    text: '100 rauchfreie Tage abhaken', value: (s) => count(s, 'rauchfrei') },
  { id: 'gym-queen', icon: '🏋️‍♀️', name: 'Gym-Queen', title: 'Gym-Queen', tier: 'schwer', goal: 50, for: ['maggie'],
    text: '50-mal im Gym gewesen', value: (s) => count(s, 'maggie-gym') },
  { id: 'henna-art', icon: '🎨', name: 'Transatlantik-Künstlerin', title: 'Künstlerin', tier: 'mittel', goal: 40, for: ['henna'],
    text: '40× kreativ sein – zeichnen, basteln, gestalten', value: (s) => count(s, 'henna-kreativ') },
  { id: 'gluecksquokka', icon: '🍀', name: 'Glücks-Quokka', title: 'Glücks-Quokka', tier: 'schwer', goal: 75, for: ['hanna'],
    text: '75 Daily Offers von Kora erledigen', value: (s) => countPrefix(s, 'offer:') },
  { id: 'bff', icon: '💛', name: 'Beste Freundinnen', title: 'Koras beste Freundin', tier: 'mittel', goal: 30, for: ['hanna'],
    text: 'Koras Freundin werden und 30 Tage zusammen mit Kora verbringen', value: (s) => (s.koraFriend ? activeDays(s) : 0) },
  // 📱 TikTok-Main-Quest
  { id: 'tt10k', icon: '📱', name: '10k-Club', title: '10k-Creator', tier: 'schwer', goal: 1, for: ['jesse', 'laurin'],
    text: '10.000 Follower auf TikTok', value: (s) => (s.tt?.at10k ? 1 : 0) },
  { id: 'ttchamp', icon: '🏁', name: 'Erster bei 10k', title: 'TikTok-Champion', tier: 'schwer', goal: 1, for: ['jesse', 'laurin'],
    text: 'Das TikTok-Rennen gewinnen: als Erster bei 10.000 Followern', value: (s) => (s.tt?.won ? 1 : 0) },
  { id: 'ttjobs', icon: '📋', name: 'Fleißige Managerin', title: 'Jesses Managerin', tier: 'mittel', goal: 25, for: ['hanna'],
    text: '25 Managerin-Aufträge für Jesse erledigen', value: (s) => s.ttm?.jobs || 0 },
  { id: 'ttstar', icon: '💼', name: 'Star-Managerin', title: 'Star-Managerin', tier: 'schwer', goal: 1, for: ['hanna'],
    text: 'Jesse auf 10.000 TikTok-Follower bringen', value: (s) => (s.ttm?.prov?.[10000] ? 1 : 0) },
  { id: 'erdbeer', icon: '🍓', name: 'Erdbeer-Retter', title: 'Erdbeer-Retter', tier: 'schwer', goal: 1, for: 'group',
    text: 'Den Erdbeer-Dieb im All besiegen (🚀 Kora im All, Etappe 3)', value: (s) => (s.spaceStory?.l3 ? 1 : 0) },
  { id: 'weltraumheld', icon: '🛸', name: 'Koras Weltraum-Held', title: 'Weltraum-Held', tier: 'geschenk', goal: 1, for: 'group',
    text: 'Kora hat sich für deine Hilfe bei der Erdbeer-Mission bedankt', value: (s) => (s.spaceThanks ? 1 : 0) },
  { id: 'quokkaherz', icon: '💕', name: 'Quokka-Herz', title: 'Quokka-Herz', tier: 'schwer', goal: 50, for: 'group',
    text: 'Insgesamt 50 ❤️-Reaktionen auf deine Tagesfotos bekommen', value: (s) => (s.hearts || []).length },
  { id: 'brieftaube', icon: '🕊️', name: 'Brieftaube', title: 'Brieftaube', tier: 'mittel', goal: 40, for: 'group',
    text: '40 Nachrichten über Kora an Freunde schicken', value: (s) => s.relaySent || 0 },
  { id: 'hauptcharakter', icon: '📖', name: 'Hauptcharakter', title: 'Hauptcharakter', tier: 'mittel', goal: 1, for: 'group',
    text: 'Alle deine persönlichen Einmal-Quests erledigen', value: (s) => {
      const qs = oneTimeQuests(s);
      return qs.length && qs.every((q) => s.questDone?.[q.id]) ? 1 : 0;
    } },
];

// Passt der Erfolg zu dieser Person? (for: Liste von Namen · 'group' = alle mit eigenem Profil)
const PERSONAL = (a) => !!a.for;
export function visibleFor(state, a) {
  if (!a.for) return true;
  const name = (state?.name || '').trim().toLowerCase();
  return a.for === 'group' ? !!profileFor(state) : a.for.includes(name);
}

const byId = (id) => ACHIEVEMENTS.find((a) => a.id === id);
const unlocked = (s) => (s.achv && typeof s.achv === 'object' ? s.achv : {});

// Titel, den jemand trägt (nur echte Titel aus der Liste – auch für Freunde)
export const titleOf = (state) => (unlocked(state)[state.title] ? byId(state.title)?.title || '' : '');
export const validTitle = (t) => (ACHIEVEMENTS.some((a) => a.title === t) ? t : '');

// 🦶- und ❤️-Reaktionen merken (aus dem Postfach). Gibt true zurück, wenn neue dazukamen.
export function recordFeet(state, reactions) {
  const keys = new Set(state.feet || []);
  const before = keys.size;
  const hearts = new Set(state.hearts || []);
  const hBefore = hearts.size;
  for (const r of reactions) {
    if (!r.photo || !r.owner) continue;
    if (r.emoji === '🦶') keys.add(`${r.photo}:${r.owner}`);
    if (r.emoji === '❤️') hearts.add(`${r.photo}:${r.owner}`);
  }
  if (keys.size === before && hearts.size === hBefore) return false;
  state.feet = [...keys].slice(0, 500);
  state.hearts = [...hearts].slice(0, 500);
  return true;
}

// Neue Erfolge freischalten → Liste der neuen (Tokens schon gutgeschrieben)
export function checkAchievements(state) {
  const got = { ...unlocked(state) };
  const fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (got[a.id] || !visibleFor(state, a)) continue;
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
  const list = ACHIEVEMENTS.filter((a) => visibleFor(state, a) || got[a.id]);
  const count = list.filter((a) => got[a.id]).length;
  // peek: bei „Fast geschafft“ schon das echte Symbol zeigen (Vorfreude statt Schloss)
  const card = (a, peek = false) => {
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
        <span class="achv-icon" aria-hidden="true">${done || peek ? a.icon : '🔒'}</span>
        <span class="achv-main">
          <strong>${esc(a.name)}</strong>
          <span class="achv-text">${esc(a.text)}</span>
          <span class="achv-title">Titel: „${esc(a.title)}“ · ${TIERS[a.tier].label} · +${TIERS[a.tier].reward} 🪙</span>
          ${foot}
        </span>
      </li>`;
  };
  // 🎯 Statt einer Wand aus Schlössern: oben die drei, die am nächsten dran sind – der Rest klappt auf
  const share = (a) => {
    try {
      return Math.min(a.value(state), a.goal) / a.goal;
    } catch {
      return 0;
    }
  };
  const tierRank = { leicht: 0, mittel: 1, schwer: 2 };
  const open = list.filter((a) => !got[a.id]);
  const near = open
    .map((a) => ({ a, p: a.goal > 1 ? share(a) : 0 }))
    .sort((x, y) => y.p - x.p || (tierRank[x.a.tier] ?? 9) - (tierRank[y.a.tier] ?? 9))
    .slice(0, 3)
    .map((x) => x.a);
  // In der vollen Liste: Geschaffte zuerst (Titel tragen), dann nach Fortschritt
  const order = (arr) => arr.slice().sort((x, y) => Number(!!got[y.id]) - Number(!!got[x.id]) || share(y) - share(x));
  const general = order(list.filter((a) => !PERSONAL(a))).map((a) => card(a)).join('');
  const personal = order(list.filter(PERSONAL)).map((a) => card(a)).join('');
  return `
    <section class="achv" id="erfolge">
      <div class="achv-head">
        <h2 class="section-title">🏆 Erfolge</h2>
        <span class="achv-count">${count} / ${list.length}</span>
      </div>
      <p class="tab-sub">Jeder Erfolg schaltet einen Titel frei. Deinen Titel sehen auch deine Freunde.</p>
      ${titleOf(state) ? '<button class="achv-off" data-action="title-set" data-id="">Titel ablegen</button>' : ''}
      ${near.length ? `<h3 class="achv-sub">🎯 Fast geschafft</h3><ul class="achv-list achv-near">${near.map((a) => card(a, true)).join('')}</ul>` : ''}
      <details class="achv-all"${achvAllOpen ? ' open' : ''}>
        <summary>Alle Erfolge ansehen <span>${count} von ${list.length} geschafft</span></summary>
        <ul class="achv-list">${general}</ul>
        ${personal ? `<h3 class="achv-sub">⭐ Nur für euch</h3>
        <ul class="achv-list">${personal}</ul>` : ''}
      </details>
    </section>`;
}

// Aufgeklappt bleibt aufgeklappt, auch wenn die Seite neu gezeichnet wird (z. B. nach „Titel tragen“)
let achvAllOpen = false;
if (typeof document !== 'undefined') {
  document.addEventListener(
    'toggle',
    (e) => {
      if (e.target?.classList?.contains('achv-all')) achvAllOpen = e.target.open;
    },
    true
  );
}
