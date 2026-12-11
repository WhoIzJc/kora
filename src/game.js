// Minispiel „Koras Beerenjagd“: Kora mit dem Finger hin und her schieben und Beeren fangen.
// Läuft als eigene Ebene über der App (eigenes Element am <body>), damit Neuzeichnen der App
// das Spiel nicht stört.
//
// Balancing: Die erste Runde pro Tag bringt +5 P (wie eine Mini-Quest), danach nur noch Spaß + Highscore.
import { dayKey } from './store.js';

export const GAME_POINTS = 5;
const ROUND_MS = 30000;
const LIVES = 3;
const BASE = import.meta.env.BASE_URL;

// Was runterfällt: Wert, Häufigkeit
const DROPS = [
  { e: '🍓', pts: 1, w: 60 },
  { e: '🫐', pts: 2, w: 22 },
  { e: '🍄', pts: 5, w: 5 }, // für Uli
  { e: '🐝', pts: 0, w: 13, bad: true },
];
const WSUM = DROPS.reduce((a, d) => a + d.w, 0);
const pickDrop = () => {
  let r = Math.random() * WSUM;
  for (const d of DROPS) if ((r -= d.w) <= 0) return d;
  return DROPS[0];
};

export const playedToday = (state) => (state.entries || []).some((e) => e.task === 'game:berries' && e.day === dayKey());

export function gameCard(state) {
  const done = playedToday(state);
  return `
    <button class="game-card" data-action="game-open">
      <img src="${BASE}kora/jump.webp" alt="" />
      <span>
        <strong>🎮 Koras Beerenjagd</strong>
        <small>${done ? `Heute schon gespielt · Rekord ${state.gameBest || 0}` : `Einmal spielen = +${GAME_POINTS} P`}</small>
      </span>
    </button>`;
}

let el = null;
let raf = 0;

export function openGame(state, { onReward }) {
  if (el) return;
  el = document.createElement('div');
  el.className = 'game';
  document.body.appendChild(el);
  document.body.classList.add('game-open');
  intro(state, onReward);
}

function close() {
  cancelAnimationFrame(raf);
  el?.remove();
  el = null;
  document.body.classList.remove('game-open');
}

function intro(state, onReward) {
  const done = playedToday(state);
  el.innerHTML = `
    <div class="game-screen">
      <button class="game-x" data-g="close" aria-label="Schließen">×</button>
      <img class="game-hero" src="${BASE}kora/cheer.webp" alt="" />
      <h2>Koras Beerenjagd</h2>
      <p>Schieb mich mit dem Finger hin und her und fang so viele Beeren wie möglich!</p>
      <div class="game-legend"><span>🍓 1</span><span>🫐 2</span><span>🍄 5</span><span>🐝 = ❤️ weg</span></div>
      <p class="game-note">${done ? `Deine Punkte für heute hast du schon – jetzt geht's um den Rekord (${state.gameBest || 0}).` : `Für die erste Runde heute gibt's +${GAME_POINTS} P.`}</p>
      <button class="set-btn game-go" data-g="start">Los geht's!</button>
    </div>`;
  el.onclick = (e) => {
    const a = e.target.closest('[data-g]')?.dataset.g;
    if (a === 'close') close();
    if (a === 'start') play(state, onReward);
  };
}

function play(state, onReward) {
  el.onclick = null;
  el.innerHTML = `
    <div class="game-field">
      <div class="game-hud"><span class="game-score">0</span><span class="game-time">30</span><span class="game-lives">${'❤️'.repeat(LIVES)}</span></div>
      <img class="game-kora" src="${BASE}kora/stand.webp" alt="" draggable="false" />
    </div>`;
  const field = el.querySelector('.game-field');
  const kora = el.querySelector('.game-kora');
  const hud = { score: el.querySelector('.game-score'), time: el.querySelector('.game-time'), lives: el.querySelector('.game-lives') };
  const W = () => field.clientWidth;
  const H = () => field.clientHeight;
  const KW = 84; // Breite von Kora
  let x = W() / 2;
  let target = x;
  let score = 0;
  let lives = LIVES;
  let drops = [];
  let lastSpawn = 0;
  let moodUntil = 0;
  const start = performance.now();
  let last = start;

  const move = (e) => {
    const r = field.getBoundingClientRect();
    target = Math.max(KW / 2, Math.min(W() - KW / 2, e.clientX - r.left));
  };
  field.addEventListener('pointerdown', move);
  field.addEventListener('pointermove', move);

  const mood = (m, ms = 450) => {
    kora.src = `${BASE}kora/${m}.webp`;
    moodUntil = performance.now() + ms;
  };

  const pop = (text, px, py, bad) => {
    const p = document.createElement('span');
    p.className = `game-pop ${bad ? 'is-bad' : ''}`;
    p.textContent = text;
    p.style.left = `${px}px`;
    p.style.top = `${py}px`;
    field.appendChild(p);
    setTimeout(() => p.remove(), 700);
  };

  const tick = (now) => {
    if (!el) return;
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    const elapsed = now - start;
    const t = elapsed / ROUND_MS; // 0 → 1: wird schneller
    // Kora gleitet zum Finger
    x += (target - x) * Math.min(1, dt * 14);
    kora.style.transform = `translateX(${x - KW / 2}px)`;
    if (moodUntil && now > moodUntil) {
      kora.src = `${BASE}kora/stand.webp`;
      moodUntil = 0;
    }
    // Neue Beeren
    if (now - lastSpawn > 700 - 380 * t) {
      lastSpawn = now;
      const d = pickDrop();
      const node = document.createElement('span');
      node.className = 'game-drop';
      node.textContent = d.e;
      field.appendChild(node);
      drops.push({ d, node, x: 20 + Math.random() * (W() - 40), y: -30, v: 150 + 170 * t + Math.random() * 60 });
    }
    // Fallen + fangen
    const catchY = H() - 70;
    for (const o of drops) {
      o.y += o.v * dt;
      o.node.style.transform = `translate(${o.x - 16}px, ${o.y}px)`;
      if (!o.done && o.y > catchY - 30 && o.y < catchY + 10 && Math.abs(o.x - x) < KW / 2 + 6) {
        o.done = true;
        o.node.remove();
        if (o.d.bad) {
          lives--;
          hud.lives.textContent = '❤️'.repeat(Math.max(0, lives)) + '🤍'.repeat(LIVES - Math.max(0, lives));
          mood('surprised', 600);
          pop('autsch!', x, catchY - 40, true);
          navigator.vibrate?.(80);
        } else {
          score += o.d.pts;
          hud.score.textContent = score;
          mood(o.d.pts >= 5 ? 'starry' : 'cheer');
          pop(`+${o.d.pts}`, x, catchY - 40);
        }
      }
      if (!o.done && o.y > H()) {
        o.done = true;
        o.node.remove();
      }
    }
    drops = drops.filter((o) => !o.done);
    hud.time.textContent = Math.max(0, Math.ceil((ROUND_MS - elapsed) / 1000));
    if (elapsed >= ROUND_MS || lives <= 0) return finish(state, score, lives <= 0, onReward);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function finish(state, score, stung, onReward) {
  const firstToday = !playedToday(state);
  const record = score > (state.gameBest || 0);
  // Belohnung + Rekord speichert main.js (gibt den neuen Stand zurück)
  const fresh = onReward({ score, firstToday });
  const mood = score >= 40 ? 'starry' : score >= 15 ? 'love' : stung ? 'sad' : 'wink';
  const line =
    score >= 40 ? 'Wahnsinn, ich platze gleich! 🤩' : score >= 15 ? 'Lecker, danke dir! 🥰' : stung ? 'Die Bienen waren gemein … 🐝' : 'Gar nicht schlecht! Nochmal?';
  el.innerHTML = `
    <div class="game-screen">
      <button class="game-x" data-g="close" aria-label="Schließen">×</button>
      <img class="game-hero" src="${BASE}kora/${mood}.webp" alt="" />
      <h2>${score} Punkte${record ? ' · Neuer Rekord! 🏆' : ''}</h2>
      <p>${line}</p>
      ${firstToday ? `<p class="game-reward">+${GAME_POINTS} P für heute ✨</p>` : `<p class="game-note">Rekord: ${fresh.gameBest || score}</p>`}
      <div class="game-btns">
        <button class="set-btn" data-g="again">Nochmal</button>
        <button class="set-btn is-quiet" data-g="close">Fertig</button>
      </div>
    </div>`;
  el.onclick = (e) => {
    const a = e.target.closest('[data-g]')?.dataset.g;
    if (a === 'close') close();
    if (a === 'again') play(fresh, onReward);
  };
}
