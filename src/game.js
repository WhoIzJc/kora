// „Spiele mit Kora“ – kleine Minispiele als eigene Ebene über der App (eigenes Element am <body>),
// damit Neuzeichnen der App das Spiel nicht stört.
//
// Balancing: Pro Spiel bringt die erste Runde am Tag +3 P (alle sechs = 18 P, gut eine kleine Quest).
// Danach geht es nur noch um Spaß + Rekorde.
import { dayKey, loadState, saveState } from './store.js';
import { mountGarf } from './garf-pet.js';
import { STORY, STORY_REWARD } from './space-story.js';
import { esc } from './util.js';
import { mjGameHelp, mjGameBuddy } from './minijesse.js';
import { STACK, runStack } from './stack-game.js';
import { CLOUDS, runClouds } from './cloud-game.js';
import { freeShip, spaceDev, LEVELS, SPACE, spaceAllowed, shipDone, shipStart, shipBuild, shipCard, shipSvg, SHIP_STEPS, runSpace, shipSetStep, shipDevPanel } from './space.js';

export const GAME_POINTS = 3;
const BASE = import.meta.env.BASE_URL;
const img = (m) => `${BASE}kora/${m}.webp`;

export const GAMES = [
  {
    id: 'berries',
    name: 'Koras Beerenjagd',
    icon: '🍓',
    hero: 'cheer',
    text: 'Schieb mich mit dem Finger hin und her und fang so viele Beeren wie möglich!',
    legend: ['🍓 1', '🫐 2', '🍄 5', '🐝 = ❤️ weg', `🔥 12 in Folge = Beeren-Rausch ×2`],
    unit: 'Punkte',
    run: runBerries,
  },
  {
    id: 'memory',
    name: 'Quokka-Memory',
    icon: '🃏',
    hero: 'question',
    text: 'Finde alle 8 Paare! Je weniger Züge du brauchst, desto besser.',
    legend: ['🍓', '🌿', '🐾', '🌸', '🥕', '🏝️', '🍄', '☀️'],
    unit: 'Züge',
    lowBetter: true,
    run: runMemory,
  },
  {
    id: 'hopper',
    name: 'Koras Hüpfrennen',
    icon: '🦘',
    hero: 'jump',
    text: 'Ich renne über Rottnest – bis die Sonne untergeht! Tipp, damit ich über Steine und Kakteen springe. In der Luft nochmal tippen = Doppelsprung.',
    legend: ['Tippen = springen', '2× = Doppelsprung', '🍓 +1 · 🫐 +3', '🌵🪨 = aua'],
    unit: 'Punkte',
    run: runHopper,
  },
  {
    id: 'gulls',
    name: 'Möwen-Alarm',
    icon: '🐦',
    hero: 'surprised',
    text: 'Hilfe, Möwen! Die wollen meine Snacks 😱 Tipp sie weg – aber nicht Pip! Das ist mein bester Freund von Rottnest, ein alter Quokka mit krummem Ohr 🐾',
    legend: ['🐦 +1', '🦅 +3', '✨ Goldmöwe +5', '🔥 Serie ab 5: +1 extra', 'Pip antippen = −3'],
    unit: 'Möwen',
    run: runGulls,
  },
  { ...STACK, run: runStack }, // 🥞 neu in 1.0
  { ...CLOUDS, run: runClouds }, // ☁️ neu
];
const gameById = (id) => (id === SPACE.id ? { ...SPACE, run: runSpace } : GAMES.find((g) => g.id === id));

export const bestOf = (state, id) => state.gameBests?.[id] ?? (id === 'berries' ? state.gameBest : undefined);
export const playedToday = (state, id) => (state.entries || []).some((e) => e.task === `game:${id}` && e.day === dayKey());

export function gameCard(state) {
  const open = GAMES.filter((g) => !playedToday(state, g.id)).length;
  return `
    <button class="game-card" data-action="game-open">
      <img src="${img('jump')}" alt="" />
      <span>
        <strong>🎮 Spiele mit Kora</strong>
        <small>${open ? `${GAMES.length} Spiele · heute noch ${open}× +${GAME_POINTS} P` : 'Heute alles gespielt – jetzt geht’s um Rekorde 🏆'}</small>
      </span>
      <span class="game-card-icons" aria-hidden="true">${GAMES.map((g) => `<i>${g.icon}</i>`).join('')}</span>
    </button>`;
}

let el = null;
let stop = null; // beendet das laufende Spiel
let onRewardFn = null;

export function openGame(state, { onReward }) {
  if (el) return;
  onRewardFn = onReward;
  el = document.createElement('div');
  el.className = 'game';
  document.body.appendChild(el);
  document.body.classList.add('game-open');
  menu(state);
}

function close() {
  stop?.();
  stop = null;
  el?.remove();
  el = null;
  document.body.classList.remove('game-open');
}

function bind(handlers) {
  el.onclick = (e) => {
    const t = e.target.closest('[data-g]');
    if (!t) return;
    const a = t.dataset.g;
    if (a === 'close') return close();
    handlers[a]?.(t);
  };
}

function bestLabel(state, g) {
  const b = bestOf(state, g.id);
  return b == null ? 'noch kein Rekord' : `Rekord: ${b} ${g.unit}`;
}

// ---------- Auswahl ----------
function menu(state) {
  if (freeShip(state)) saveState(state);
  el.innerHTML = `
    <div class="game-screen">
      <button class="game-x" data-g="close" aria-label="Schließen">×</button>
      <img class="game-hero is-small" src="${img('cheer')}" alt="" />
      <h2>Spiele mit Kora</h2>
      <p>Was spielen wir? Die erste Runde in jedem Spiel bringt heute +${GAME_POINTS} P.</p>
      <div class="game-pick">
        ${GAMES.map(
          (g) => `
          <button class="game-pick-item" data-g="intro" data-id="${g.id}">
            ${g.id === CLOUDS.id && bestOf(state, g.id) == null ? '<span class="game-new">NEU</span>' : ''}
            <span class="game-pick-icon">${g.icon}</span>
            <strong>${g.name}</strong>
            <small>${playedToday(state, g.id) ? '✅ heute gespielt' : `+${GAME_POINTS} P`} · ${bestLabel(state, g)}</small>
          </button>`
        ).join('')}
        ${
          spaceAllowed(state)
            ? `<button class="game-pick-item is-space" data-g="space">
                ${shipSvg(shipDone(state) ? SHIP_STEPS.length : state.ship?.step || 0, 54)}
                <strong>🚀 Kora im All</strong>
                <small>${shipDone(state) ? bestLabel(state, SPACE) : `🛠️ Raumschiff im Bau · ${state.ship?.step || 0} / ${SHIP_STEPS.length}`}</small>
              </button>`
            : ''
        }
      </div>
    </div>`;
  bind({ intro: (t) => intro(state, gameById(t.dataset.id)), space: () => space() });
}

// ---------- 🚀 Kora im All: Werft bzw. Modus-Auswahl ----------
function space(msg) {
  const st = loadState();
  if (freeShip(st) || shipStart(st)) saveState(st);
  if (!shipDone(st)) {
    el.innerHTML = `
      <div class="game-screen is-space-bg">
        <button class="game-x" data-g="close" aria-label="Schließen">×</button>
        ${msg ? `<p class="ship-msg">${msg}</p>` : ''}
        ${shipCard(st, { cheat: spaceDev(st) })}
        <button class="game-back" data-g="menu">← Andere Spiele</button>
      </div>`;
    const build = () => {
      const s2 = loadState();
      const m = shipBuild(s2);
      if (!m) return;
      saveState(s2);
      space(m);
    };
    return bind({ 'ship-build': build, 'dev-step': devStep, 'dev-story': devStory, 'dev-god': devGod, 'dev-skip': devSkip, 'dev-uli': devUli, 'dev-pet': devPet, menu: () => menu(st) });
  }
  const story = storyOf(st);
  if (!story.intro) {
    return storyScreen(STORY.intro, () => {
      const s2 = loadState();
      s2.spaceStory = { ...storyOf(s2), intro: true };
      saveState(s2);
      space();
    });
  }
  el.innerHTML = `
    <div class="game-screen is-space-bg">
      <button class="game-x" data-g="close" aria-label="Schließen">×</button>
      ${msg ? `<p class="ship-msg">${msg}</p>` : ''}
      ${shipSvg(SHIP_STEPS.length, 130)}
      <h2>🚀 Kora im All</h2>
      <p>Hol Koras Erdbeeren zurück! Zieh mit dem Finger irgendwo – das Schiff fliegt mit, ich schieße von selbst. Nur der kleine Punkt in der Mitte ist verwundbar.</p>
      <div class="game-legend"><span>⭐ mehr Kanonen</span><span>🛡️ Schild</span><span>❤️ Leben</span></div>
      <div class="space-modes">
        ${['l1', 'l2', 'l3'].map((id, i) => {
          const done = !!story[id];
          const open = i === 0 || story[['l1', 'l2', 'l3'][i - 1]];
          const name = id === 'l3' && done ? STORY.l3.nameDone : STORY[id].name;
          return open
            ? `<button class="space-mode is-open${done ? ' is-done' : ''}" data-g="level" data-id="${id}">${done ? '✅' : '🍓'} ${name}<small>${done ? 'geschafft · nochmal spielen' : `+${STORY_REWARD[id]} 🪙 beim ersten Mal`}</small></button>`
            : `<button class="space-mode" disabled>🔒 ${name}<small>erst die Etappe davor schaffen</small></button>`;
        }).join('')}
        <button class="space-mode is-open is-endless" data-g="start">♾️ Endlos<small>${bestLabel(st, SPACE)}</small></button>
        <button class="space-mode is-quiet" data-g="replay">📜 Geschichte nochmal ansehen</button>
      </div>
      <button class="game-back" data-g="menu">← Andere Spiele</button>
      ${spaceDev(st) ? shipDevPanel(st) : ''}
    </div>`;
  bind({
    start: () => start(loadState(), gameById(SPACE.id)),
    level: (t) => storyScreen(STORY[t.dataset.id].pre, () => startLevel(t.dataset.id)),
    replay: () => storyScreen(STORY.intro, () => space()),
    'dev-step': devStep,
    'dev-story': devStory,
    'dev-god': devGod,
    'dev-uli': devUli,
    'dev-pet': devPet,
    'dev-skip': devSkip,
    menu: () => menu(st),
  });
}

const storyOf = (st) => (st.spaceStory && typeof st.spaceStory === 'object' ? st.spaceStory : {});

// ---------- 🍓 Story-Szenen (Seite für Seite) ----------
function storyScreen(pages, done, i = 0) {
  const pg = pages[i];
  if (!pg) return done();
  el.innerHTML = storyHtml(pages, i, true);
  bind({ next: () => storyScreen(pages, done, i + 1), skip: () => done() });
}

// Kora spricht jede Person mit ihrem eigenen Namen an
function playerName() {
  const n = (loadState().name || '').trim();
  return n ? n[0].toUpperCase() + n.slice(1) : 'du';
}

function storyHtml(pages, i, closable) {
  const pg = pages[i];
  const [who, pic] = pg.img.split(':');
  const src = who === 'kora' ? img(pic) : who === 'pet' ? `${import.meta.env.BASE_URL}space/garf-pet-${pic}.webp` : `${import.meta.env.BASE_URL}space/garfungle-${pic}.webp`;
  const garf = who !== 'kora';
  return `
    <div class="game-screen is-space-bg story">
      ${closable ? '<button class="game-x" data-g="close" aria-label="Schließen">×</button>' : ''}
      <img class="story-img${garf ? ' is-garf' : ''}${pg.dark ? ' is-dark' : ''}${pg.shake ? ' is-shake' : ''}" src="${src}" alt="" />
      <div class="story-box">
        <strong class="story-who${garf ? ' is-garf' : ''}">${esc(pg.who)}</strong>
        <p>${esc(pg.text.replace(/\{name\}/g, playerName()))}</p>
      </div>
      <button class="set-btn game-go" data-g="next">${pg.btn || 'Weiter ›'}</button>
      ${i < pages.length - 1 ? '<button class="game-back" data-g="skip">Überspringen</button>' : ''}
      <small class="story-dots">${pages.map((_, k) => (k === i ? '●' : '○')).join(' ')}</small>
    </div>`;
}

// ---------- Spiel verlassen (mit Rückfrage, Spiel pausiert solange) ----------
function addQuit(field, leave) {
  const btn = document.createElement('button');
  btn.className = 'game-quit';
  btn.setAttribute('aria-label', 'Spiel verlassen');
  btn.textContent = '✕';
  field.appendChild(btn);
  const block = (e) => e.stopPropagation();
  btn.addEventListener('pointerdown', block);
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (field.querySelector('.game-confirm')) return;
    field.__pause?.(true);
    const ov = document.createElement('div');
    ov.className = 'game-confirm';
    ov.innerHTML = `
      <div class="game-confirm-box">
        <img src="${img('question')}" alt="" />
        <strong>Spiel wirklich verlassen?</strong>
        <p>Diese Runde zählt dann nicht.</p>
        <div class="game-btns">
          <button class="set-btn" data-q="stay">Weiterspielen</button>
          <button class="set-btn is-quiet" data-q="leave">Verlassen</button>
        </div>
      </div>`;
    ov.addEventListener('pointerdown', block);
    ov.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const q = ev.target.closest('[data-q]')?.dataset.q;
      if (q === 'stay') {
        ov.remove();
        field.__pause?.(false);
      }
      if (q === 'leave') {
        stop?.();
        stop = null;
        leave();
      }
    });
    field.appendChild(ov);
  });
}

// Direkt Kora im All öffnen (z. B. für Koras Nachricht beim Start)
export function openSpace(state, opts) {
  openGame(state, opts);
  space();
}

// Wann sich Kora fürs Erdbeer-Retten bedankt: zufällig 3 bis 30 Stunden später
export const thanksTime = () => Date.now() + (3 + Math.random() * 27) * 3600e3;

// ---------- Etappe spielen ----------
function startLevel(id, atBoss = false) {
  el.onclick = null;
  el.innerHTML = '<div class="game-field is-space"><div class="game-hud"></div></div>';
  const field = el.querySelector('.game-field');
  const hud = field.querySelector('.game-hud');
  let ended = false;
  addQuit(field, () => space());
  stop = runSpace(field, {
    hud: (html) => (hud.innerHTML = html),
    end: (score, extra = {}) => {
      if (ended) return;
      ended = true;
      stop?.();
      stop = null;
      levelEnd(id, score, extra);
    },
  }, id, {
    atBoss: atBoss || !!loadState().spaceSkip,
    beforeBoss: STORY[id].boss ? (resume) => storyOverlay(field, STORY[id].boss, resume) : null,
  });
}

// Story-Szene über dem pausierten Spiel (das Spielfeld bleibt darunter erhalten)
function storyOverlay(field, pages, done) {
  const ov = document.createElement('div');
  ov.className = 'story-overlay';
  field.appendChild(ov);
  let i = 0;
  const finish = () => {
    ov.remove();
    done();
  };
  const draw = () => {
    if (!pages[i]) return finish();
    ov.innerHTML = storyHtml(pages, i, false);
  };
  ov.addEventListener('pointerdown', (e) => e.stopPropagation());
  ov.addEventListener('click', (e) => {
    e.stopPropagation();
    const a = e.target.closest('[data-g]')?.dataset.g;
    if (a === 'next') { i++; draw(); }
    if (a === 'skip') finish();
  });
  draw();
}

function levelEnd(id, score, { win, reachedBoss }) {
  if (!win) {
    el.innerHTML = `
      <div class="game-screen is-space-bg">
        <button class="game-x" data-g="close" aria-label="Schließen">×</button>
        <img class="game-hero" src="${img('sad')}" alt="" />
        <h2>Abgeschossen 💥</h2>
        <p>${esc(STORY[id].fail)}</p>
        <div class="game-btns">
          ${reachedBoss ? '<button class="set-btn" data-g="boss">⚔️ Ab Boss nochmal</button>' : ''}
          <button class="set-btn${reachedBoss ? ' is-quiet' : ''}" data-g="again">Von vorn</button>
          <button class="set-btn is-quiet" data-g="back">Zurück</button>
        </div>
        ${reachedBoss ? '<p class="game-note">Checkpoint! Du startest direkt beim Boss – mit Dreifach-Kanone.</p>' : ''}
      </div>`;
    return bind({ again: () => startLevel(id), boss: () => startLevel(id, true), back: () => space() });
  }
  const s = loadState();
  const first = !storyOf(s)[id];
  if (first) {
    s.spaceStory = { ...storyOf(s), [id]: true };
    if (id === 'l3' && !s.spaceThanksAt) s.spaceThanksAt = thanksTime();
    s.tokens = (s.tokens || 0) + STORY_REWARD[id];
    saveState(s);
  }
  // 🐱 Uli bekommt sein eigenes Ende – und Garfungle zieht bei ihm ein
  const uliEnd = id === 'l3' && (String(s.name || '').trim().toLowerCase() === 'uli' || s.spaceAsUli);
  if (uliEnd) {
    return storyScreen(STORY.l3.winUli, () => {
      const s2 = loadState();
      const fresh = !s2.garfPet;
      s2.garfPet = true;
      saveState(s2);
      mountGarf(s2);
      space(`${first ? `<strong>🍓 ${esc(STORY.l3.nameDone)} geschafft!</strong> +${STORY_REWARD.l3} 🪙 · Titel „Erdbeer-Retter“ 🎖️<br />` : ''}${fresh ? '🐱 <strong>Garfungle wohnt jetzt bei dir!</strong> Er liegt unten auf der Leiste – streichel ihn mal.' : '🐱 Garfungle schnurrt zufrieden.'}`);
    });
  }
  storyScreen(STORY[id].win, () =>
    space(first ? `<strong>🍓 ${esc(id === 'l3' ? STORY.l3.nameDone : STORY[id].name)} geschafft!</strong> +${STORY_REWARD[id]} 🪙${id === 'l3' ? ' · Titel „Erdbeer-Retter“ 🎖️' : ''}` : '<strong>Nochmal geschafft!</strong> 💪')
  );
}

// 🛠️ Test: Etappen direkt beim Boss starten
function devSkip() {
  const s2 = loadState();
  s2.spaceSkip = !s2.spaceSkip;
  saveState(s2);
  space(s2.spaceSkip ? '🛠️ Etappen starten jetzt direkt beim Boss' : '🛠️ Etappen wieder normal');
  el.querySelector('.ship-dev')?.setAttribute('open', '');
}

// 🛠️ Test: Ulis Ende spielen / Garfungle bei mir wohnen lassen
function devUli() {
  const s2 = loadState();
  s2.spaceAsUli = !s2.spaceAsUli;
  saveState(s2);
  space(s2.spaceAsUli ? '🛠️ Etappe 3 endet jetzt mit Ulis Ende' : '🛠️ Wieder das normale Ende');
  el.querySelector('.ship-dev')?.setAttribute('open', '');
}
function devPet() {
  const s2 = loadState();
  s2.garfPet = !s2.garfPet;
  saveState(s2);
  mountGarf(s2);
  space(s2.garfPet ? '🛠️ Garfungle wohnt jetzt bei dir (unten auf der Leiste)' : '🛠️ Garfungle ist ausgezogen');
  el.querySelector('.ship-dev')?.setAttribute('open', '');
}

// 🛠️ Test: unverwundbar an/aus
function devGod() {
  const s2 = loadState();
  s2.spaceGod = !s2.spaceGod;
  saveState(s2);
  space(s2.spaceGod ? '🛠️ Unverwundbar an – nur zum Testen!' : '🛠️ Unverwundbar aus');
  el.querySelector('.ship-dev')?.setAttribute('open', '');
}

// 🛠️ Test: Story-Fortschritt setzen (0 = alles zurück, 1–3 = so viele Etappen geschafft)
function devStory(t) {
  const n = Number(t.dataset.n);
  const s2 = loadState();
  s2.spaceStory = { intro: n > 0 || undefined, l1: n >= 1 || undefined, l2: n >= 2 || undefined, l3: n >= 3 || undefined };
  if (n === 0) s2.spaceStory = {};
  saveState(s2);
  space(n === 0 ? '🛠️ Geschichte zurückgesetzt' : `🛠️ Etappen 1–${n} als geschafft markiert`);
  el.querySelector('.ship-dev')?.setAttribute('open', '');
}

// 🛠️ Werft-Schritt erfüllen / zurücksetzen (Panel bleibt offen)
function devStep(t) {
  const s2 = loadState();
  const msg = shipSetStep(s2, Number(t.dataset.n));
  saveState(s2);
  space(msg);
  el.querySelector('.ship-dev')?.setAttribute('open', '');
}

function intro(state, g) {
  const done = playedToday(state, g.id);
  el.innerHTML = `
    <div class="game-screen">
      <button class="game-x" data-g="close" aria-label="Schließen">×</button>
      <img class="game-hero" src="${img(g.hero)}" alt="" />
      <h2>${g.icon} ${g.name}</h2>
      <p>${g.text}</p>
      <div class="game-legend">${g.legend.map((l) => `<span>${l}</span>`).join('')}</div>
      <p class="game-note">${done ? `Punkte hast du heute schon – jetzt geht's um den Rekord (${bestLabel(state, g)}).` : `Für die erste Runde heute gibt's +${GAME_POINTS} P.`}</p>
      <button class="set-btn game-go" data-g="start">Los geht's!</button>
      <button class="game-back" data-g="menu">← Anderes Spiel</button>
    </div>`;
  bind({ start: () => start(state, g), menu: () => menu(state) });
}

function start(state, g) {
  el.onclick = null;
  el.innerHTML = `<div class="game-field is-${g.id}"><div class="game-hud"></div></div>`;
  const field = el.querySelector('.game-field');
  const hud = field.querySelector('.game-hud');
  let ended = false;
  addQuit(field, () => (g.id === SPACE.id ? space() : menu(loadState())));
  const mj = g.id !== SPACE.id && mjGameHelp(loadState()) ? mjGameBuddy(field) : null;
  stop = g.run(field, {
    mj,
    hud: (html) => (hud.innerHTML = html),
    end: (score, extra = {}) => {
      if (ended) return;
      ended = true;
      stop?.();
      stop = null;
      finish(state, g, score, extra);
    },
  });
}

function finish(state, g, score, { fail, line } = {}) {
  const firstToday = !playedToday(state, g.id);
  const old = bestOf(state, g.id);
  const counts = !(g.lowBetter && fail); // nicht fertig gespielt → kein Rekord
  const record = counts && (old == null || (g.lowBetter ? score < old : score > old));
  const fresh = onRewardFn({ game: g, score, firstToday, record });
  const mood = record ? 'starry' : fail ? 'sad' : 'love';
  el.innerHTML = `
    <div class="game-screen">
      <button class="game-x" data-g="close" aria-label="Schließen">×</button>
      <img class="game-hero" src="${img(mood)}" alt="" />
      <h2>${score} ${g.unit}${record ? ' · Neuer Rekord! 🏆' : ''}</h2>
      <p>${line || (record ? 'Wahnsinn, ich bin so stolz! 🤩' : 'Gut gespielt! Nochmal?')}</p>
      ${firstToday ? `<p class="game-reward">+${GAME_POINTS} P für heute ✨</p>` : `<p class="game-note">${bestLabel(fresh, g)}</p>`}
      <div class="game-btns">
        <button class="set-btn" data-g="again">Nochmal</button>
        <button class="set-btn is-quiet" data-g="menu">Anderes Spiel</button>
      </div>
    </div>`;
  bind({ again: () => start(fresh, g), menu: () => (g.id === SPACE.id ? space() : menu(fresh)) });
}

// ================= Spiel 1: Beerenjagd =================
// Beerengarten: Früchte fallen aus dem Busch oben, Kora fängt sie mit dem Korb.
// 🔥 Beeren-Rausch: 12 Früchte in Folge gefangen (ohne eine fallen zu lassen) → 5 s lang zählt alles doppelt und keine Bienen.
// Bienen summen im Zickzack. Liegengelassene Früchte brechen die Serie.
function runBerries(field, { hud, end, mj }) {
  const ROUND_MS = 30000;
  const LIVES = 3;
  const RUSH_AT = 12;
  const RUSH_MS = 5000;
  const DROPS = [
    { e: '🍓', pts: 1, w: 60 },
    { e: '🫐', pts: 2, w: 22 },
    { e: '🍄', pts: 5, w: 5 }, // für Uli
    { e: '🐝', pts: 0, w: 13, bad: true },
  ];
  // 🧑 Jesse: halb so viele Bienen + ab und zu ein Herz von ihm (+5)
  if (mj) {
    DROPS[3].w = 6;
    DROPS.push({ e: '💛', pts: 5, w: 4, gift: true });
  }
  const pickDrop = (noBees) => {
    const list = noBees ? DROPS.filter((d) => !d.bad) : DROPS;
    let r = Math.random() * list.reduce((a, d) => a + d.w, 0);
    for (const d of list) if ((r -= d.w) <= 0) return d;
    return list[0];
  };
  field.insertAdjacentHTML(
    'beforeend',
    `<div class="ber-sun"></div>
     <div class="hop-cloud" style="top:16%;left:8%"></div><div class="hop-cloud is-s" style="top:24%;left:60%"></div>
     <div class="ber-hills"></div>
     <div class="ber-meadow"></div>
     <div class="ber-bush"></div>
     <div class="gul-bar ber-bar"><i></i></div>
     <div class="ber-player"><img src="${img('stand')}" alt="" draggable="false" /><span class="ber-basket"></span></div>`
  );
  const player = field.querySelector('.ber-player');
  const kora = player.querySelector('img');
  const basket = player.querySelector('.ber-basket');
  const bar = field.querySelector('.ber-bar i');
  const W = () => field.clientWidth;
  const H = () => field.clientHeight;
  const KW = 92;
  let x = W() / 2;
  let target = x;
  let score = 0;
  let lives = LIVES;
  let streak = 0;
  let rushUntil = 0;
  let shields = mj ? 2 : 0; // 🧑 so viele Bienen verscheucht er
  let drops = [];
  let lastSpawn = 0;
  let moodUntil = 0;
  let raf = 0;
  const t0 = performance.now();
  let last = t0;
  const show = (secs) =>
    hud(
      `<span>🍓 ${score}</span><span class="gul-combo ${rushUntil ? 'is-hot' : ''}">${rushUntil ? '🔥 ×2' : streak >= 4 ? `🧺 ${streak}/${RUSH_AT}` : ''}</span><span>${'❤️'.repeat(Math.max(0, lives))}${'🤍'.repeat(LIVES - Math.max(0, lives))}</span>`
    );
  show(30);
  const move = (e) => {
    const r = field.getBoundingClientRect();
    target = Math.max(KW / 2, Math.min(W() - KW / 2, e.clientX - r.left));
  };
  field.addEventListener('pointerdown', move);
  field.addEventListener('pointermove', move);
  const mood = (m, ms = 450) => {
    kora.src = img(m);
    moodUntil = performance.now() + ms;
  };
  const sparkle = (px, py, emoji, n = 6) => {
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'gul-feather';
      p.textContent = emoji;
      const a = -Math.PI * (0.15 + 0.7 * (i / (n - 1 || 1)));
      const d = 30 + Math.random() * 30;
      p.style.left = `${px}px`;
      p.style.top = `${py}px`;
      p.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      p.style.setProperty('--dy', `${Math.sin(a) * d}px`);
      p.style.setProperty('--r', `${Math.random() * 180 - 90}deg`);
      field.appendChild(p);
      setTimeout(() => p.remove(), 700);
    }
  };
  const tick = (now) => {
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    const elapsed = now - t0;
    const t = elapsed / ROUND_MS;
    const prevX = x;
    x += (target - x) * Math.min(1, dt * 14);
    const lean = Math.max(-14, Math.min(14, ((x - prevX) / (dt || 0.016)) / 60));
    player.style.transform = `translate3d(${x - KW / 2}px, 0, 0) rotate(${lean}deg)`;
    if (moodUntil && now > moodUntil) {
      kora.src = img('stand');
      moodUntil = 0;
    }
    if (rushUntil && now > rushUntil) {
      rushUntil = 0;
      field.classList.remove('is-rush');
    }
    if (now - lastSpawn > (700 - 380 * t) * (rushUntil ? 0.6 : 1)) {
      lastSpawn = now;
      const d = pickDrop(!!rushUntil);
      const node = document.createElement('span');
      node.className = `game-drop ber-drop ${d.bad ? 'is-bee' : ''}`;
      node.textContent = d.e;
      field.appendChild(node);
      drops.push({ d, node, x0: 24 + Math.random() * (W() - 48), y: 78, v: 150 + 170 * t + Math.random() * 60, ph: Math.random() * 6, rot: Math.random() * 40 - 20 });
    }
    const catchY = H() - 96;
    for (const o of drops) {
      o.y += o.v * dt;
      o.x = o.d.bad ? o.x0 + Math.sin(o.y / 40 + o.ph) * 22 : o.x0;
      const rot = o.d.bad ? Math.sin(now / 60) * 12 : o.rot + Math.sin(o.y / 50 + o.ph) * 15;
      o.node.style.transform = `translate3d(${o.x - 16}px, ${o.y}px, 0) rotate(${rot}deg)`;
      if (!o.done && o.y > catchY - 34 && o.y < catchY + 12 && Math.abs(o.x - x) < KW / 2 + (mj ? 20 : 6)) {
        o.done = true;
        o.node.remove();
        if (o.d.bad && shields > 0) {
          shields--;
          pop(field, 'verscheucht! 🧑', x, catchY - 40);
          mj.say(shields ? 'Weg da, Biene! 😤 Die hab ich erledigt.' : 'Die letzte hab ich noch verscheucht – ab jetzt pass auf! 😅', 'grr');
        } else if (o.d.bad) {
          lives--;
          streak = 0;
          mood('surprised', 600);
          pop(field, 'autsch!', x, catchY - 40, true);
          player.classList.remove('is-hurt');
          void player.offsetWidth;
          player.classList.add('is-hurt');
          field.classList.remove('is-shake');
          void field.offsetWidth;
          field.classList.add('is-shake');
          navigator.vibrate?.(80);
        } else {
          const pts = o.d.pts * (rushUntil ? 2 : 1);
          score += pts;
          streak++;
          if (!rushUntil && streak >= RUSH_AT) {
            streak = 0;
            rushUntil = now + RUSH_MS;
            field.classList.add('is-rush');
            banner(field, 'Beeren-Rausch! 🔥 ×2');
            if (mj) mj.say('Jetzt alles einsammeln! 🧺💨', 'shout', 1500);
          }
          if (o.d.gift) mj.say('Von mir für dich! 💛 +5', 'love', 1800);
          mood(o.d.pts >= 5 ? 'starry' : 'cheer');
          pop(field, `+${pts}`, x, catchY - 46);
          sparkle(x, catchY - 10, o.d.pts >= 5 ? '✨' : rushUntil ? '🔥' : '✨', o.d.pts >= 5 ? 8 : 4);
          basket.classList.remove('is-bump');
          void basket.offsetWidth;
          basket.classList.add('is-bump');
        }
      }
      if (!o.done && o.y > H() - 40) {
        o.done = true;
        if (!o.d.bad) {
          if (!rushUntil) streak = 0;
          o.node.classList.add('is-splat');
          setTimeout(() => o.node.remove(), 500);
        } else o.node.remove();
      }
    }
    drops = drops.filter((o) => !o.done);
    bar.style.transform = `scaleX(${Math.max(0, 1 - t)})`;
    show(Math.max(0, Math.ceil((ROUND_MS - elapsed) / 1000)));
    if (elapsed >= ROUND_MS || lives <= 0) {
      const stung = lives <= 0;
      return end(score, {
        line: score >= 48 ? 'Wahnsinn, ich platze gleich! 🤩' : score >= 18 ? 'Lecker, danke dir! 🥰' : stung ? 'Die Bienen waren gemein … 🐝' : undefined,
      });
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

// großes Banner in der Mitte (Serien, Meilensteine)
function banner(field, text) {
  const b = document.createElement('div');
  b.className = 'hop-banner';
  b.textContent = text;
  field.appendChild(b);
  setTimeout(() => b.remove(), 1100);
}

function pop(field, text, px, py, bad) {
  const p = document.createElement('span');
  p.className = `game-pop ${bad ? 'is-bad' : ''}`;
  p.textContent = text;
  p.style.left = `${px}px`;
  p.style.top = `${py}px`;
  field.appendChild(p);
  setTimeout(() => p.remove(), 700);
}

// ================= Spiel 2: Memory =================
// Picknickdecke mit Karten, die reinfliegen. Kora sitzt unten und fiebert mit.
// Paare in Folge → Serien-Banner (nur Show, gezählt werden weiter die Züge).
function runMemory(field, { hud, end, mj }) {
  const faces = ['🍓', '🌿', '🐾', '🌸', '🥕', '🏝️', '🍄', '☀️'];
  const deck = [...faces, ...faces]
    .map((f) => ({ f, r: Math.random() }))
    .sort((a, b) => a.r - b.r)
    .map((c) => c.f);
  let moves = 0;
  let found = 0;
  let run = 0;
  let open = [];
  let lock = true; // bis alle Karten ausgeteilt sind
  const t0 = Date.now();
  let timer = 0;
  const show = () => hud(`<span>🃏 ${found} / 8</span><span>👣 ${moves} Züge</span><span>⏱ ${Math.floor((Date.now() - t0) / 1000)}s</span>`);
  show();
  timer = setInterval(show, 1000);
  field.insertAdjacentHTML('beforeend', `<img class="mem-kora" src="${img('question')}" alt="" draggable="false" />`);
  const kora = field.querySelector('.mem-kora');
  let faceT = 0;
  const face = (m, ms = 900) => {
    kora.src = img(m);
    kora.classList.remove('is-bounce');
    void kora.offsetWidth;
    kora.classList.add('is-bounce');
    clearTimeout(faceT);
    faceT = setTimeout(() => (kora.src = img('question')), ms);
  };
  const grid = document.createElement('div');
  grid.className = 'mem-grid';
  grid.innerHTML = deck
    .map((f, i) => `<button class="mem-card is-deal" data-i="${i}" style="--d:${i * 45}ms"><span class="mem-back"><b>🐾</b></span><span class="mem-front">${f}</span></button>`)
    .join('');
  field.appendChild(grid);
  const cards = [...grid.querySelectorAll('.mem-card')];
  let dealT = setTimeout(() => {
    cards.forEach((c) => c.classList.remove('is-deal'));
    if (!mj) lock = false;
  }, 16 * 45 + 450);
  const sparkle = (c) => {
    const r = c.getBoundingClientRect();
    const f = field.getBoundingClientRect();
    const px = r.left - f.left + r.width / 2;
    const py = r.top - f.top + r.height / 2;
    for (let i = 0; i < 6; i++) {
      const p = document.createElement('i');
      p.className = 'gul-feather';
      p.textContent = '✨';
      const a = (i / 6) * Math.PI * 2;
      p.style.left = `${px}px`;
      p.style.top = `${py - 10}px`;
      p.style.setProperty('--dx', `${Math.cos(a) * 42}px`);
      p.style.setProperty('--dy', `${Math.sin(a) * 42}px`);
      p.style.setProperty('--r', '0deg');
      field.appendChild(p);
      setTimeout(() => p.remove(), 700);
    }
  };
  // 🧑 Jesse: am Anfang kurz alle Karten zeigen
  let misses = 0;
  let peeking = false, peekT = 0;
  if (mj) {
    setTimeout(() => {
      cards.forEach((c) => c.classList.add('is-open'));
      mj.say('Psst … kurz gucken! 👀 Sag’s keinem.', 'smug', 2000);
      setTimeout(() => {
        cards.forEach((c) => c.classList.remove('is-open'));
        lock = false;
      }, 1600);
    }, 16 * 45 + 450);
    // …und gut 10 Sekunden später nochmal gaaanz kurz (nur die, die noch zu sind)
    peekT = setTimeout(() => {
      if (found === faces.length || !grid.isConnected) return;
      const shut = cards.filter((c) => !c.classList.contains('is-open') && !c.classList.contains('is-done'));
      if (!shut.length) return;
      peeking = true;
      shut.forEach((c) => c.classList.add('is-open'));
      mj.say('Nochmal ganz schnell! 👀⚡', 'smug', 1600);
      setTimeout(() => {
        shut.forEach((c) => c.classList.remove('is-open'));
        peeking = false;
      }, 750);
    }, 12400);
  }
  grid.addEventListener('click', (e) => {
    const c = e.target.closest('.mem-card');
    if (!c || lock || peeking || c.classList.contains('is-open') || c.classList.contains('is-done')) return;
    c.classList.add('is-open');
    open.push(c);
    if (open.length < 2) return;
    moves++;
    const [a, b] = open;
    open = [];
    if (deck[a.dataset.i] === deck[b.dataset.i]) {
      found++;
      run++;
      misses = 0;
      show();
      setTimeout(() => {
        a.classList.add('is-done', 'is-match');
        b.classList.add('is-done', 'is-match');
        sparkle(a);
        sparkle(b);
        navigator.vibrate?.(20);
      }, 300);
      if (run >= 2 && found < faces.length) banner(field, run >= 4 ? `${run} Paare am Stück! 🤯` : `${run}er-Serie! 🔥`);
      face(run >= 2 ? 'starry' : 'cheer');
      if (found === faces.length) {
        lock = true;
        setTimeout(() => {
          cards.forEach((c, i) => setTimeout(() => c.classList.add('is-wave'), i * 40));
          face('love', 2000);
        }, 650);
        setTimeout(
          () =>
            end(moves, {
              line: moves <= 12 ? 'Was für ein Gedächtnis! 🧠✨' : moves <= 18 ? 'Super gemacht! 🥰' : 'Geschafft! Beim nächsten Mal weniger Züge? 😉',
            }),
          1700
        );
      }
    } else {
      run = 0;
      // 🧑 zweimal daneben → Jesse zeigt, wo das Gegenstück zur ersten Karte liegt
      if (mj && ++misses >= 2) {
        misses = 0;
        const j = deck.findIndex((f, i) => f === deck[a.dataset.i] && i !== Number(a.dataset.i));
        const hint = grid.children[j];
        mj.say(`Das ${deck[a.dataset.i]} liegt da drüben! 👉`, 'idea', 2000);
        setTimeout(() => {
          hint?.classList.add('is-hint');
          setTimeout(() => hint?.classList.remove('is-hint'), 1300);
        }, 750);
      }
      lock = true;
      show();
      setTimeout(() => {
        a.classList.add('is-wrong');
        b.classList.add('is-wrong');
        face('surprised', 700);
      }, 380);
      setTimeout(() => {
        a.classList.remove('is-open', 'is-wrong');
        b.classList.remove('is-open', 'is-wrong');
        lock = false;
      }, 900);
    }
  });
  return () => {
    clearInterval(timer);
    clearTimeout(peekT);
    clearTimeout(faceT);
    clearTimeout(dealT);
  };
}

// ================= Spiel 3: Hüpfrennen =================
// Parallax-Insel (Wolken, Meer, Dünen, Büsche, Sand), Tag → Sonnenuntergang, Doppelsprung, Beeren in der Luft.
// Punkte: jedes übersprungene Hindernis +1, jede Beere +1.
function runHopper(field, { hud, end, mj }) {
  field.insertAdjacentHTML(
    'beforeend',
    `<div class="hop-sky is-dusk"></div>
     <div class="hop-sun"></div>
     <div class="hop-cloud" style="top:14%"></div><div class="hop-cloud is-s" style="top:24%"></div><div class="hop-cloud" style="top:8%"></div>
     <div class="hop-layer hop-sea"></div>
     <div class="hop-layer hop-dunes"></div>
     <div class="hop-layer hop-bush"></div>
     <div class="hop-layer hop-ground"></div>
     <div class="hop-speed"></div>
     <div class="hop-shadow"></div>
     <div class="hop-kora"><img src="${img('jump')}" alt="" draggable="false" /></div>
     <div class="hop-hint">Tippen = springen · in der Luft nochmal = Doppelsprung</div>`
  );
  const $ = (s) => field.querySelector(s);
  const kora = $('.hop-kora');
  const koraImg = kora.firstElementChild;
  const shadow = $('.hop-shadow');
  const dusk = $('.hop-sky.is-dusk');
  const sun = $('.hop-sun');
  const speedFx = $('.hop-speed');
  const clouds = [...field.querySelectorAll('.hop-cloud')].map((node, i) => ({ node, x: 60 + i * 140, v: 0.05 + i * 0.025 }));
  const layers = [
    { node: $('.hop-sea'), f: 0.12, tile: 120 },
    { node: $('.hop-dunes'), f: 0.3, tile: 400 },
    { node: $('.hop-bush'), f: 0.6, tile: 260 },
    { node: $('.hop-ground'), f: 1, tile: 80 },
  ];
  const W = () => field.clientWidth;
  const groundY = () => field.clientHeight * 0.28; // Höhe der Bodenkante von unten
  const KX = 50; // Koras Position von links
  const KS = 72; // Größe
  let y = 0; // Höhe über dem Boden
  let vy = 0;
  let air = false;
  let dbl = false; // Doppelsprung schon verbraucht?
  let spin = 0;
  let squash = 0;
  let score = 0;
  let dist = 0;
  let obs = [];
  let berries = [];
  let nextSpawn = performance.now() + 1100;
  let nextBerry = performance.now() + 2500;
  let raf = 0;
  let over = false;
  let saves = mj ? 2 : 0; // 🧑 so oft fängt Jesse sie auf
  const t0 = performance.now();
  let last = t0;
  const show = () => hud(`<span>🦘 ${score}</span><span>${'💛'.repeat(saves)}</span><span>🏝️ ${Math.floor(dist / 50)} m</span>`);
  show();
  const dust = (n, big) => {
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i');
      d.className = 'hop-dust';
      d.style.left = `${KX + 26 + Math.random() * 20}px`;
      d.style.bottom = `${groundY()}px`;
      d.style.setProperty('--dx', `${-20 - Math.random() * (big ? 60 : 30)}px`);
      d.style.setProperty('--dy', `${-6 - Math.random() * (big ? 26 : 14)}px`);
      d.style.setProperty('--s', `${0.6 + Math.random() * (big ? 1 : 0.6)}`);
      field.appendChild(d);
      setTimeout(() => d.remove(), 600);
    }
  };
  const banner = (text) => {
    const b = document.createElement('div');
    b.className = 'hop-banner';
    b.textContent = text;
    field.appendChild(b);
    setTimeout(() => b.remove(), 1100);
  };
  const add = (pts) => {
    const before = score;
    score += pts;
    if (Math.floor(score / 10) > Math.floor(before / 10)) {
      banner(`${Math.floor(score / 10) * 10}! ${['🔥', '💨', '🌟', '🚀', '👑'][Math.min(4, Math.floor(score / 10) - 1)]}`);
      if (mj && Math.random() < 0.6) mj.say(['Lauf, Hanna, lauf! 🏃‍♀️', 'Wahnsinn, weiter so! 📣', 'Keiner hüpft wie du! 💛'][Math.floor(Math.random() * 3)], 'shout', 1500);
    }
    show();
  };
  const jump = (e) => {
    e.preventDefault();
    if (over) return;
    if (!air) {
      vy = 760;
      air = true;
      dbl = false;
      squash = -0.25; // Strecken beim Absprung
      dust(4);
    } else if (!dbl) {
      vy = 640;
      dbl = true;
      spin = 1;
      const r = document.createElement('i');
      r.className = 'hop-ring';
      r.style.left = `${KX + KS / 2}px`;
      r.style.bottom = `${groundY() + y + 10}px`;
      field.appendChild(r);
      setTimeout(() => r.remove(), 450);
    }
    $('.hop-hint')?.classList.add('is-gone');
  };
  field.addEventListener('pointerdown', jump);
  const key = (e) => {
    if (e.code === 'Space' || e.key === 'ArrowUp') jump(e);
  };
  document.addEventListener('keydown', key);
  const place = (node, x, h) => (node.style.transform = `translate3d(${x}px, ${-h}px, 0)`);
  const tick = (now) => {
    const dt = Math.min(40, now - last) / 1000;
    last = now;
    const sec = (now - t0) / 1000;
    const speed = mj ? 240 + Math.min(250, sec * 10) : 260 + Math.min(340, sec * 14); // 🧑 Jesse bremst ein bisschen
    const g = groundY();
    dist += speed * dt;
    // 🌅 Tag → Sonnenuntergang über ~70 s
    const t = Math.min(1, sec / 70);
    dusk.style.opacity = t;
    sun.style.transform = `translate3d(0, ${t * 120}px, 0)`;
    speedFx.style.opacity = Math.max(0, (speed - 420) / 180);
    for (const l of layers) l.node.style.transform = `translate3d(${-((dist * l.f) % l.tile)}px, 0, 0)`;
    for (const c of clouds) {
      c.x -= speed * c.v * dt;
      if (c.x < -140) c.x = W() + Math.random() * 120;
      c.node.style.transform = `translate3d(${c.x}px, 0, 0)`;
    }
    // Kora
    if (air) {
      vy -= 2100 * dt;
      y += vy * dt;
      if (y <= 0) {
        y = 0;
        vy = 0;
        air = false;
        squash = 0.3; // plattdrücken bei der Landung
        dust(6, true);
      }
    }
    squash *= Math.pow(0.0005, dt);
    if (spin > 0) spin = Math.max(0, spin - dt * 2.4);
    const tilt = air ? Math.max(-18, Math.min(18, -vy / 40)) : Math.sin(now / 70) * 3;
    const bob = air ? 0 : Math.abs(Math.sin(now / 90)) * 4;
    kora.style.transform = `translate3d(0, ${-y - bob}px, 0) rotate(${tilt - (spin > 0 ? (1 - spin) * 360 : 0)}deg) scale(${1 + squash * 0.6}, ${1 - squash * 0.6})`;
    const sh = Math.max(0.35, 1 - y / 220);
    shadow.style.transform = `translateX(-50%) scale(${sh})`;
    shadow.style.opacity = sh;
    // Hindernisse
    if (now > nextSpawn) {
      const r = Math.random();
      const type = sec > 18 && r < 0.18 ? 'double' : sec > 30 && r < 0.3 ? 'tall' : r < 0.6 ? 'rock' : 'cactus';
      const node = document.createElement('span');
      node.className = `hop-obs is-${type}`;
      node.innerHTML = { rock: '🪨', cactus: '🌵', double: '🪨<b>🪨</b>', tall: '🌵<b>🌵</b>' }[type];
      field.appendChild(node);
      const [w, h] = { rock: [32, 26], cactus: [34, 42], double: [66, 26], tall: [34, 74] }[type];
      obs.push({ node, x: W() + 20, w, h });
      nextSpawn = now + (950 + Math.random() * 900) * (300 / speed) * (type === 'tall' || type === 'double' ? 1.25 : 1);
    }
    // Beeren in der Luft (manche nur mit Doppelsprung erreichbar)
    if (now > nextBerry) {
      const node = document.createElement('span');
      node.className = 'hop-berry';
      const gold = Math.random() < 0.12;
      node.textContent = gold ? '🫐' : '🍓';
      field.appendChild(node);
      berries.push({ node, x: W() + 20, h: 70 + Math.random() * 120, pts: gold ? 3 : 1 });
      nextBerry = now + 1800 + Math.random() * 2600;
    }
    for (const b of berries) {
      b.x -= speed * dt;
      place(b.node, b.x, g + b.h + Math.sin(now / 200 + b.x / 50) * 5);
      if (!b.got && b.x < KX + KS - 10 && b.x + 26 > KX + 10 && b.h + 26 > y + 8 && b.h < y + KS - 8) {
        b.got = true;
        b.node.classList.add('is-got');
        pop(field, `+${b.pts}`, b.x + 14, field.clientHeight - g - b.h - 20);
        add(b.pts);
        setTimeout(() => b.node.remove(), 300);
      }
    }
    berries = berries.filter((b) => {
      if (b.x < -40 && !b.got) b.node.remove();
      return b.x >= -40 && !b.got;
    });
    for (const o of obs) {
      o.x -= speed * dt;
      place(o.node, o.x, g - 4);
      // Treffer? (etwas großzügig)
      if (!o.hit && o.x < KX + KS - 22 && o.x + o.w > KX + 22 && y < o.h - 6) {
        o.hit = true;
        if (saves > 0) {
          // 🧑 Jesse räumt das Hindernis weg und gibt ihr Schwung
          saves--;
          o.passed = true;
          o.node.classList.add('is-kicked');
          vy = 640;
          air = true;
          dbl = false;
          pop(field, 'Jesse fängt dich! 💛', KX + 40, field.clientHeight - g - 150);
          mj.say(saves ? 'Hab dich! 🫶 Einmal geht noch.' : 'Puh! Das war mein letzter Rettungs-Hechtsprung 😅', 'proud');
          show();
          continue;
        }
        over = true;
        koraImg.src = img('surprised');
        kora.classList.add('is-hurt');
        field.classList.add('is-shake');
        dust(10, true);
        navigator.vibrate?.(120);
        setTimeout(() => end(score, { fail: true, line: score >= 40 ? 'Was für ein Lauf! 🏃‍♀️💨' : score >= 15 ? 'Gar nicht schlecht! 🦘' : 'Aua … mein Fuß! Nochmal? 😅' }), 800);
        return;
      }
      if (!o.passed && o.x + o.w < KX) {
        o.passed = true;
        add(o.w > 50 || o.h > 50 ? 2 : 1); // Doppel-Hindernisse zählen doppelt
      }
    }
    obs = obs.filter((o) => {
      if (o.x < -90) {
        o.node.remove();
        return false;
      }
      return true;
    });
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', key);
  };
}

// ================= Spiel 4: Möwen-Alarm =================
// 🐾 Pip: Koras bester Freund – ein alter, grau-brauner Quokka mit krummem Ohr, grauen Brauen, Brille und Bärtchen
const PIP_SVG = `<svg class="gull-mob" viewBox="0 0 100 100" role="img" aria-label="Pip">
  <ellipse cx="50" cy="96" rx="34" ry="22" fill="#857261"/>
  <ellipse cx="27" cy="28" rx="10" ry="11" fill="#857261"/><ellipse cx="27" cy="29.5" rx="5.5" ry="6.5" fill="#d6a39c"/>
  <path d="M66 30c4-6 12-9 18-6 6 3 9 10 8 17-1 5-5 6-7 3-2-5-6-10-13-11z" fill="#857261"/><path d="M80 29c4 2 7 7 7 11-3-3-6-6-10-8z" fill="#6f5e4f"/>
  <ellipse cx="50" cy="54" rx="33" ry="30" fill="#9c8875"/>
  <ellipse cx="50" cy="67" rx="17" ry="13" fill="#d9c8b4"/>
  <ellipse cx="29" cy="62" rx="5" ry="3.2" fill="#e3a59b" opacity=".7"/><ellipse cx="71" cy="62" rx="5" ry="3.2" fill="#e3a59b" opacity=".7"/>
  <path d="M29 40q7-6 15-1M56 39q8-5 15 1" stroke="#f1ede6" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  <path d="M35 51q3-2.5 6 0M59 51q3-2.5 6 0" stroke="#2a1d14" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <circle cx="38" cy="51" r="8.5" fill="rgba(255,255,255,.18)" stroke="#5a4535" stroke-width="2.2"/><circle cx="62" cy="51" r="8.5" fill="rgba(255,255,255,.18)" stroke="#5a4535" stroke-width="2.2"/><path d="M46.5 50q3.5-2 7 0" stroke="#5a4535" stroke-width="2.2" fill="none"/>
  <ellipse cx="50" cy="61" rx="4.8" ry="3.4" fill="#3a2a20"/>
  <path d="M44 68q6 5 12 0" stroke="#3a2a20" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M42 74q8 9 16 0q-2 7-8 8q-6-1-8-8z" fill="#f1ede6"/>
  <path d="M33 66l-9 -2M33 69l-9 1M67 66l9 -2M67 69l9 1" stroke="#f1ede6" stroke-width="1.4" stroke-linecap="round"/>
</svg>`;

// Strand mit Wellen, 9 Sandlöcher, Möwen flattern raus. Zeitring zeigt, wie lange eine bleibt.
// Serie: ab 5 Treffern in Folge +1 extra pro Möwe. Entwischte Möwen klauen einen Snack (und brechen die Serie).
function runGulls(field, { hud, end, mj }) {
  const ROUND_MS = 30000;
  const SNACKS = ['🍓', '🥪', '🍉', '🍪', '🧃'];
  field.insertAdjacentHTML(
    'beforeend',
    `<div class="gul-sun"></div>
     <div class="hop-cloud" style="top:12%;left:12%"></div><div class="hop-cloud is-s" style="top:20%;left:62%"></div>
     <div class="gul-sea"><i></i><i></i></div>
     <div class="gul-bar"><i></i></div>
     <div class="gul-blanket">${SNACKS.map((s) => `<span>${s}</span>`).join('')}</div>`
  );
  const grid = document.createElement('div');
  grid.className = 'gull-grid';
  grid.innerHTML = Array.from({ length: 9 }, (_, i) => `<button class="gull-hole" data-i="${i}"><span class="gull-pit"></span><span class="gull-slot"></span><span class="gull-lip"></span><span class="gull-ring"></span></button>`).join('');
  field.appendChild(grid);
  const holes = [...grid.children];
  const bar = field.querySelector('.gul-bar i');
  const snackEls = [...field.querySelectorAll('.gul-blanket span')];
  let score = 0;
  let combo = 0;
  let timer = 0;
  let rush = false;
  const t0 = Date.now();
  const left = () => Math.max(0, ROUND_MS - (Date.now() - t0));
  const show = () => hud(`<span>🐦 ${score}</span><span class="gul-combo ${combo >= 5 ? 'is-hot' : ''}">${combo >= 3 ? `🔥 ×${combo}` : ''}</span><span>⏱ ${Math.ceil(left() / 1000)}</span>`);
  show();
  const barT = setInterval(() => {
    bar.style.transform = `scaleX(${left() / ROUND_MS})`;
    if (left() < 6000 && !rush) {
      rush = true;
      field.classList.add('is-rush');
      banner('Endspurt! ⚡');
    }
    show();
  }, 100);
  const banner = (text) => {
    const b = document.createElement('div');
    b.className = 'hop-banner';
    b.textContent = text;
    field.appendChild(b);
    setTimeout(() => b.remove(), 1100);
  };
  const posOf = (h) => {
    const r = h.getBoundingClientRect();
    const f = field.getBoundingClientRect();
    return [r.left - f.left + r.width / 2, r.top - f.top + r.height * 0.25];
  };
  const burst = (h, emoji) => {
    const [px, py] = posOf(h);
    for (let i = 0; i < 7; i++) {
      const p = document.createElement('i');
      p.className = 'gul-feather';
      p.textContent = emoji;
      const a = (i / 7) * Math.PI * 2 + Math.random() * 0.5;
      const d = 40 + Math.random() * 30;
      p.style.left = `${px}px`;
      p.style.top = `${py + 20}px`;
      p.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      p.style.setProperty('--dy', `${Math.sin(a) * d - 20}px`);
      p.style.setProperty('--r', `${Math.random() * 360 - 180}deg`);
      field.appendChild(p);
      setTimeout(() => p.remove(), 700);
    }
  };
  // Snack geklaut (nur Optik): einer verschwindet, kommt nach ein paar Sekunden wieder
  const steal = (h) => {
    const s = snackEls.find((x) => !x.classList.contains('is-gone'));
    if (!s) return;
    s.classList.add('is-gone');
    const [px, py] = posOf(h);
    const fly = document.createElement('i');
    fly.className = 'gul-thief';
    fly.innerHTML = `🐦<b>${s.textContent}</b>`;
    fly.style.left = `${px}px`;
    fly.style.top = `${py}px`;
    field.appendChild(fly);
    setTimeout(() => fly.remove(), 900);
    setTimeout(() => s.classList.remove('is-gone'), 5000);
  };
  const clear = (h) => {
    delete h.dataset.what;
    h.classList.remove('is-up', 'is-hit', 'is-gold', 'is-pip', 'is-big');
    h.querySelector('.gull-slot').innerHTML = '';
  };
  const spawn = () => {
    const elapsed = Date.now() - t0;
    if (elapsed >= ROUND_MS) {
      return end(score, { line: score >= 42 ? 'Mein Held! Keine Möwe weit und breit 🦸' : score >= 22 ? 'Danke, meine Snacks sind sicher! 🥰' : 'Puh … ein paar haben was geklaut 🐦' });
    }
    const t = elapsed / ROUND_MS;
    const free = holes.filter((h) => !h.dataset.what);
    if (free.length) {
      const h = free[Math.floor(Math.random() * free.length)];
      const r = Math.random();
      const what = r < 0.15 ? 'pip' : r < 0.19 ? 'gold' : r < 0.31 ? 'big' : 'gull';
      h.dataset.what = what;
      h.querySelector('.gull-slot').innerHTML =
        what === 'pip' ? PIP_SVG : `<span class="gull-mob">${what === 'big' ? '🦅' : '🐦'}</span>`;
      const stay = (1150 - 550 * t) * (mj ? 1.35 : 1) * (what === 'gold' ? 0.7 : 1); // 🧑 Jesse hält sie ein bisschen fest
      h.style.setProperty('--stay', `${stay}ms`);
      h.classList.add('is-up', `is-${what}`);
      setTimeout(() => {
        if (h.dataset.what !== what) return;
        if (what !== 'pip') {
          combo = 0;
          steal(h);
          show();
        }
        clear(h);
      }, stay);
    }
    timer = setTimeout(spawn, (620 - 330 * t) * (rush ? 0.8 : 1));
  };
  const hit = (h, byJesse) => {
    const what = h.dataset.what;
    const [px, py] = posOf(h);
    combo++;
    const base = what === 'gold' ? 5 : what === 'big' ? 3 : 1;
    const pts = base + (combo >= 5 ? 1 : 0);
    score += pts;
    if (combo === 5 || combo === 10 || combo === 20) banner(`${combo}er-Serie! 🔥`);
    pop(field, `${byJesse ? '🧑 ' : ''}+${pts}`, px, py);
    burst(h, what === 'gold' ? '✨' : '🪶');
    h.classList.add('is-hit');
    delete h.dataset.what;
    setTimeout(() => clear(h), 260);
    show();
    return what;
  };
  grid.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('.gull-hole');
    if (!h?.dataset.what) return;
    if (h.dataset.what === 'pip') {
      const [px, py] = posOf(h);
      score = Math.max(0, score - 3);
      combo = 0;
      pop(field, 'Hey! Das ist Pip! −3', px, py, true);
      burst(h, '💢');
      field.classList.remove('is-shake');
      void field.offsetWidth;
      field.classList.add('is-shake');
      navigator.vibrate?.(80);
      h.classList.add('is-hit');
      delete h.dataset.what;
      setTimeout(() => clear(h), 260);
      show();
      return;
    }
    navigator.vibrate?.(15);
    const what = hit(h);
    if (mj && what !== 'gull' && Math.random() < 0.4) mj.say(['Den großen hast du! 🦅💪', 'Stark, Hanna! 📣', 'Ja! Weg mit dem! 😤'][Math.floor(Math.random() * 3)], 'shout', 1500);
  });
  // 🧑 Jesse haut zwischendurch selbst eine Möwe weg (Punkte gehören ihr)
  let mjT = 0;
  const jesseHit = () => {
    if (Date.now() - t0 >= ROUND_MS) return;
    const up = holes.filter((h) => h.dataset.what && h.dataset.what !== 'pip');
    if (up.length) {
      const h = up[Math.floor(Math.random() * up.length)];
      h.classList.add('is-mj');
      setTimeout(() => h.classList.remove('is-mj'), 260);
      hit(h, true);
      if (Math.random() < 0.45) mj.say(['Zack! Die hab ich! 👊', 'Weg mit dir, Möwe! 😤', 'Ich helf mit! 💪', `Für dich, Hanna! 💛`][Math.floor(Math.random() * 4)], 'shout', 1500);
    }
    mjT = setTimeout(jesseHit, 2200 + Math.random() * 1800);
  };
  if (mj) mjT = setTimeout(jesseHit, 2500);
  timer = setTimeout(spawn, 700);
  setTimeout(() => banner('Los! 🐦'), 50);
  return () => {
    clearTimeout(timer);
    clearTimeout(mjT);
    clearInterval(barT);
  };
}
