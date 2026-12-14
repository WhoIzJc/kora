// „Spiele mit Kora“ – kleine Minispiele als eigene Ebene über der App (eigenes Element am <body>),
// damit Neuzeichnen der App das Spiel nicht stört.
//
// Balancing: Pro Spiel bringt die erste Runde am Tag +3 P (alle fünf = 15 P, wie eine kleine Quest).
// Danach geht es nur noch um Spaß + Rekorde.
import { dayKey, loadState, saveState } from './store.js';
import { mountGarf } from './garf-pet.js';
import { STORY, STORY_REWARD } from './space-story.js';
import { esc } from './util.js';
import { mjGameHelp, mjGameBuddy } from './minijesse.js';
import { STACK, runStack } from './stack-game.js';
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
    legend: ['🍓 1', '🫐 2', '🍄 5', '🐝 = ❤️ weg'],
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
    text: 'Ich renne über Rottnest! Tipp irgendwo hin, damit ich über Steine und Kakteen springe.',
    legend: ['Tippen = springen', '🌵🪨 = aua', 'wird immer schneller'],
    unit: 'Sprünge',
    run: runHopper,
  },
  {
    id: 'gulls',
    name: 'Möwen-Alarm',
    icon: '🐦',
    hero: 'surprised',
    text: 'Hilfe, Möwen! Die wollen meine Snacks 😱 Tipp sie weg – aber nicht Pip! Das ist mein bester Freund von Rottnest, ein alter Quokka mit krummem Ohr 🐾',
    legend: ['🐦 +1', '🦅 +3', 'Pip antippen = −3'],
    unit: 'Möwen',
    run: runGulls,
  },
  { ...STACK, run: runStack }, // 🥞 neu in 1.0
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
            ${g.id === STACK.id && bestOf(state, g.id) == null ? '<span class="game-new">NEU</span>' : ''}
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
function runBerries(field, { hud, end, mj }) {
  const ROUND_MS = 30000;
  const LIVES = 3;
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
  const WSUM = DROPS.reduce((a, d) => a + d.w, 0);
  const pickDrop = () => {
    let r = Math.random() * WSUM;
    for (const d of DROPS) if ((r -= d.w) <= 0) return d;
    return DROPS[0];
  };
  field.insertAdjacentHTML('beforeend', `<img class="game-kora" src="${img('stand')}" alt="" draggable="false" />`);
  const kora = field.querySelector('.game-kora');
  const W = () => field.clientWidth;
  const H = () => field.clientHeight;
  const KW = 84;
  let x = W() / 2;
  let target = x;
  let score = 0;
  let lives = LIVES;
  let shields = mj ? 2 : 0; // 🧑 so viele Bienen verscheucht er
  let drops = [];
  let lastSpawn = 0;
  let moodUntil = 0;
  let raf = 0;
  const t0 = performance.now();
  let last = t0;
  const show = (secs) =>
    hud(`<span>🍓 ${score}</span><span>⏱ ${secs}</span><span>${'❤️'.repeat(Math.max(0, lives))}${'🤍'.repeat(LIVES - Math.max(0, lives))}</span>`);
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
  const tick = (now) => {
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    const elapsed = now - t0;
    const t = elapsed / ROUND_MS;
    x += (target - x) * Math.min(1, dt * 14);
    kora.style.transform = `translateX(${x - KW / 2}px)`;
    if (moodUntil && now > moodUntil) {
      kora.src = img('stand');
      moodUntil = 0;
    }
    if (now - lastSpawn > 700 - 380 * t) {
      lastSpawn = now;
      const d = pickDrop();
      const node = document.createElement('span');
      node.className = 'game-drop';
      node.textContent = d.e;
      field.appendChild(node);
      drops.push({ d, node, x: 20 + Math.random() * (W() - 40), y: -30, v: 150 + 170 * t + Math.random() * 60 });
    }
    const catchY = H() - 70;
    for (const o of drops) {
      o.y += o.v * dt;
      o.node.style.transform = `translate(${o.x - 16}px, ${o.y}px)`;
      if (!o.done && o.y > catchY - 30 && o.y < catchY + 10 && Math.abs(o.x - x) < KW / 2 + (mj ? 20 : 6)) {
        o.done = true;
        o.node.remove();
        if (o.d.bad && shields > 0) {
          shields--;
          pop(field, 'verscheucht! 🧑', x, catchY - 40);
          mj.say(shields ? 'Weg da, Biene! 😤 Die hab ich erledigt.' : 'Die letzte hab ich noch verscheucht – ab jetzt pass auf! 😅', 'grr');
        } else if (o.d.bad) {
          lives--;
          mood('surprised', 600);
          pop(field, 'autsch!', x, catchY - 40, true);
          navigator.vibrate?.(80);
        } else {
          score += o.d.pts;
          if (o.d.gift) mj.say('Von mir für dich! 💛 +5', 'love', 1800);
          mood(o.d.pts >= 5 ? 'starry' : 'cheer');
          pop(field, `+${o.d.pts}`, x, catchY - 40);
        }
      }
      if (!o.done && o.y > H()) {
        o.done = true;
        o.node.remove();
      }
    }
    drops = drops.filter((o) => !o.done);
    show(Math.max(0, Math.ceil((ROUND_MS - elapsed) / 1000)));
    if (elapsed >= ROUND_MS || lives <= 0) {
      const stung = lives <= 0;
      return end(score, {
        line: score >= 40 ? 'Wahnsinn, ich platze gleich! 🤩' : score >= 15 ? 'Lecker, danke dir! 🥰' : stung ? 'Die Bienen waren gemein … 🐝' : undefined,
      });
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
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
function runMemory(field, { hud, end, mj }) {
  const faces = ['🍓', '🌿', '🐾', '🌸', '🥕', '🏝️', '🍄', '☀️'];
  const deck = [...faces, ...faces]
    .map((f) => ({ f, r: Math.random() }))
    .sort((a, b) => a.r - b.r)
    .map((c) => c.f);
  let moves = 0;
  let found = 0;
  let open = [];
  let lock = false;
  const t0 = Date.now();
  let timer = 0;
  const show = () => hud(`<span>🃏 ${found} / 8</span><span>👣 ${moves} Züge</span><span>⏱ ${Math.floor((Date.now() - t0) / 1000)}s</span>`);
  show();
  timer = setInterval(show, 1000);
  const grid = document.createElement('div');
  grid.className = 'mem-grid';
  grid.innerHTML = deck.map((f, i) => `<button class="mem-card" data-i="${i}"><span class="mem-back">🐾</span><span class="mem-front">${f}</span></button>`).join('');
  field.appendChild(grid);
  // 🧑 Jesse: am Anfang kurz alle Karten zeigen
  let misses = 0;
  let peeking = false, peekT = 0;
  if (mj) {
    lock = true;
    const cards = grid.querySelectorAll('.mem-card');
    cards.forEach((c) => c.classList.add('is-open'));
    mj.say('Psst … kurz gucken! 👀 Sag’s keinem.', 'smug', 2000);
    setTimeout(() => {
      cards.forEach((c) => c.classList.remove('is-open'));
      lock = false;
    }, 1600);
    // …und gut 10 Sekunden später nochmal gaaanz kurz (nur die, die noch zu sind)
    peekT = setTimeout(() => {
      if (found === faces.length || !grid.isConnected) return;
      const shut = [...cards].filter((c) => !c.classList.contains('is-open') && !c.classList.contains('is-done'));
      if (!shut.length) return;
      peeking = true;
      shut.forEach((c) => c.classList.add('is-open'));
      mj.say('Nochmal ganz schnell! 👀⚡', 'smug', 1600);
      setTimeout(() => {
        shut.forEach((c) => c.classList.remove('is-open'));
        peeking = false;
      }, 750);
    }, 11600);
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
      a.classList.add('is-done');
      b.classList.add('is-done');
      found++;
      misses = 0;
      show();
      if (found === faces.length) {
        setTimeout(
          () =>
            end(moves, {
              line: moves <= 12 ? 'Was für ein Gedächtnis! 🧠✨' : moves <= 18 ? 'Super gemacht! 🥰' : 'Geschafft! Beim nächsten Mal weniger Züge? 😉',
            }),
          500
        );
      }
    } else {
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
        a.classList.remove('is-open');
        b.classList.remove('is-open');
        lock = false;
      }, 750);
    }
  });
  return () => {
    clearInterval(timer);
    clearTimeout(peekT);
  };
}

// ================= Spiel 3: Hüpfrennen =================
function runHopper(field, { hud, end, mj }) {
  field.insertAdjacentHTML(
    'beforeend',
    `<div class="hop-ground"></div><img class="hop-kora" src="${img('jump')}" alt="" draggable="false" />`
  );
  const kora = field.querySelector('.hop-kora');
  const W = () => field.clientWidth;
  const KX = 50; // Koras Position von links
  const KS = 70; // Größe
  let y = 0; // Höhe über dem Boden
  let vy = 0;
  let jumps = 0;
  let obs = [];
  let nextSpawn = 0;
  let raf = 0;
  let over = false;
  let saves = mj ? 2 : 0; // 🧑 so oft fängt Jesse sie auf
  const t0 = performance.now();
  let last = t0;
  const show = () => hud(`<span>🦘 ${jumps}</span><span>${'💛'.repeat(saves)}</span><span>🏝️ Rottnest</span>`);
  show();
  const jump = (e) => {
    e.preventDefault();
    if (y <= 0.5 && !over) vy = 720;
  };
  field.addEventListener('pointerdown', jump);
  const key = (e) => {
    if (e.code === 'Space' || e.key === 'ArrowUp') jump(e);
  };
  document.addEventListener('keydown', key);
  const tick = (now) => {
    const dt = Math.min(40, now - last) / 1000;
    last = now;
    const sec = (now - t0) / 1000;
    const speed = mj ? 240 + Math.min(250, sec * 10) : 260 + Math.min(340, sec * 14); // 🧑 Jesse bremst ein bisschen
    vy -= 2000 * dt;
    y = Math.max(0, y + vy * dt);
    if (y === 0) vy = 0;
    kora.style.transform = `translateY(${-y}px)`;
    if (now > nextSpawn) {
      const big = Math.random() < 0.3;
      const node = document.createElement('span');
      node.className = 'hop-obs';
      node.textContent = big ? '🌵' : '🪨';
      field.appendChild(node);
      obs.push({ node, x: W() + 20, w: big ? 34 : 30, h: big ? 40 : 26 });
      nextSpawn = now + (900 + Math.random() * 900) * (300 / speed);
    }
    for (const o of obs) {
      o.x -= speed * dt;
      o.node.style.transform = `translateX(${o.x}px)`;
      // Treffer? (etwas großzügig)
      if (!o.hit && o.x < KX + KS - 22 && o.x + o.w > KX + 22 && y < o.h - 6) {
        o.hit = true;
        if (saves > 0) {
          // 🧑 Jesse räumt das Hindernis weg und gibt ihr Schwung
          saves--;
          o.passed = true;
          o.x = -999;
          o.node.remove();
          vy = 620;
          pop(field, 'Jesse fängt dich! 💛', KX + 40, field.clientHeight - 190);
          mj.say(saves ? 'Hab dich! 🫶 Einmal geht noch.' : 'Puh! Das war mein letzter Rettungs-Hechtsprung 😅', 'proud');
          show();
          continue;
        }
        over = true;
        kora.src = img('surprised');
        navigator.vibrate?.(120);
        setTimeout(() => end(jumps, { fail: true, line: jumps >= 25 ? 'Was für ein Lauf! 🏃‍♀️💨' : jumps >= 10 ? 'Gar nicht schlecht! 🦘' : 'Aua … mein Fuß! Nochmal? 😅' }), 600);
        return;
      }
      if (!o.passed && o.x + o.w < KX) {
        o.passed = true;
        jumps++;
        show();
      }
    }
    obs = obs.filter((o) => {
      if (o.x < -60) {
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
function runGulls(field, { hud, end, mj }) {
  const ROUND_MS = 30000;
  const grid = document.createElement('div');
  grid.className = 'gull-grid';
  grid.innerHTML = Array.from({ length: 9 }, (_, i) => `<button class="gull-hole" data-i="${i}"></button>`).join('');
  field.appendChild(grid);
  const holes = [...grid.children];
  let score = 0;
  let timer = 0;
  const t0 = Date.now();
  const show = () => hud(`<span>🐦 ${score}</span><span>⏱ ${Math.max(0, Math.ceil((ROUND_MS - (Date.now() - t0)) / 1000))}</span><span>🍓 Snacks</span>`);
  show();
  const spawn = () => {
    const elapsed = Date.now() - t0;
    if (elapsed >= ROUND_MS) {
      return end(score, { line: score >= 35 ? 'Mein Held! Keine Möwe weit und breit 🦸' : score >= 18 ? 'Danke, meine Snacks sind sicher! 🥰' : 'Puh … ein paar haben was geklaut 🐦' });
    }
    const t = elapsed / ROUND_MS;
    const free = holes.filter((h) => !h.dataset.what);
    if (free.length) {
      const h = free[Math.floor(Math.random() * free.length)];
      const r = Math.random();
      const what = r < 0.16 ? 'pip' : r < 0.28 ? 'big' : 'gull';
      h.dataset.what = what;
      h.innerHTML = what === 'pip' ? `<img src="${img('love')}" alt="Pip" />` : `<span>${what === 'big' ? '🦅' : '🐦'}</span>`;
      h.classList.add('is-up');
      const stay = (1100 - 550 * t) * (mj ? 1.35 : 1); // 🧑 Jesse hält sie ein bisschen fest
      setTimeout(() => {
        if (h.dataset.what === what) clear(h);
      }, stay);
    }
    show();
    timer = setTimeout(spawn, 620 - 330 * t);
  };
  const clear = (h) => {
    delete h.dataset.what;
    h.classList.remove('is-up', 'is-hit');
    h.innerHTML = '';
  };
  grid.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('.gull-hole');
    if (!h?.dataset.what) return;
    const what = h.dataset.what;
    const r = h.getBoundingClientRect();
    const f = field.getBoundingClientRect();
    const px = r.left - f.left + r.width / 2;
    const py = r.top - f.top;
    if (what === 'pip') {
      score = Math.max(0, score - 3);
      pop(field, 'Hey! Das ist Pip! −3', px, py, true);
      navigator.vibrate?.(80);
    } else {
      const pts = what === 'big' ? 3 : 1;
      score += pts;
      if (mj && what === 'big' && Math.random() < 0.4) mj.say(['Den großen hast du! 🦅💪', 'Stark, Hanna! 📣', 'Ja! Weg mit dem! 😤'][Math.floor(Math.random() * 3)], 'shout', 1500);
      pop(field, `+${pts}`, px, py);
    }
    h.classList.add('is-hit');
    delete h.dataset.what;
    setTimeout(() => clear(h), 150);
    show();
  });
  // 🧑 Jesse haut zwischendurch selbst eine Möwe weg (Punkte gehören ihr)
  let mjT = 0;
  const jesseHit = () => {
    if (Date.now() - t0 >= ROUND_MS) return;
    const up = holes.filter((h) => h.dataset.what && h.dataset.what !== 'pip');
    if (up.length) {
      const h = up[Math.floor(Math.random() * up.length)];
      const pts = h.dataset.what === 'big' ? 3 : 1;
      score += pts;
      const r = h.getBoundingClientRect();
      const f = field.getBoundingClientRect();
      pop(field, `🧑 +${pts}`, r.left - f.left + r.width / 2, r.top - f.top);
      h.classList.add('is-hit', 'is-mj');
      delete h.dataset.what;
      setTimeout(() => {
        h.classList.remove('is-mj');
        clear(h);
      }, 150);
      show();
      if (Math.random() < 0.45) mj.say(['Zack! Die hab ich! 👊', 'Weg mit dir, Möwe! 😤', 'Ich helf mit! 💪', `Für dich, Hanna! 💛`][Math.floor(Math.random() * 4)], 'shout', 1500);
    }
    mjT = setTimeout(jesseHit, 2200 + Math.random() * 1800);
  };
  if (mj) mjT = setTimeout(jesseHit, 2500);
  timer = setTimeout(spawn, 400);
  return () => {
    clearTimeout(timer);
    clearTimeout(mjT);
  };
}
