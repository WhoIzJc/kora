// 🧘 Kurz durchatmen mit Kora – geführte Atemübung (~1 Minute) als eigene Ebene über der App.
//
// Balancing: Die erste Übung am Tag bringt +5 P (Leben). Das ist so viel wie Zahnseide –
// „Meditiert“ (5+ Minuten) bringt 10 P, eine Minute Atmen also die Hälfte.
import { loadState, dayKey } from './store.js';

export const BREATHE_POINTS = 5;
export const BREATHE_TASK = 'atem';
const BASE = import.meta.env.BASE_URL;
const img = (m) => `${BASE}kora/${m}.webp`;

// Muster: Phasen in Sekunden · Runden so, dass es etwa eine Minute dauert
export const PATTERNS = [
  { id: 'ruhe', name: 'Entspannen', icon: '🌊', note: '4 ein · 4 halten · 6 aus', phases: [['in', 4], ['hold', 4], ['out', 6]], rounds: 5 },
  { id: 'box', name: 'Box-Atmung', icon: '🟦', note: '4 · 4 · 4 · 4 – macht klar im Kopf', phases: [['in', 4], ['hold', 4], ['out', 4], ['hold2', 4]], rounds: 4 },
  { id: 'schlaf', name: 'Einschlafen', icon: '🌙', note: '4 ein · 7 halten · 8 aus', phases: [['in', 4], ['hold', 7], ['out', 8]], rounds: 4 },
];
const WORDS = { in: 'Einatmen', hold: 'Halten', out: 'Ausatmen', hold2: 'Halten' };
const CHEERS = ['Gut so 💛', 'Ganz ruhig …', 'Du machst das super', 'Schultern locker 🌿', 'Nur du und dein Atem', 'Fast geschafft ✨'];

export const breathedToday = (state) => (state.entries || []).some((e) => e.task === BREATHE_TASK && e.day === dayKey());

let el = null;
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const clear = () => {
  timers.forEach(clearTimeout);
  timers = [];
};

export function breatheOpen() {
  return !!el;
}

// onDone(pattern) wird nur gerufen, wenn die Übung zu Ende gemacht wurde
export function openBreathe({ onDone } = {}) {
  if (el) return;
  el = document.createElement('div');
  el.className = 'breathe';
  document.body.appendChild(el);
  document.body.classList.add('breathe-open');
  pick(onDone);
}

export function closeBreathe() {
  clear();
  el?.remove();
  el = null;
  document.body.classList.remove('breathe-open');
}

function pick(onDone) {
  const done = breathedToday(loadState());
  el.innerHTML = `
    <div class="breathe-screen">
      <button class="breathe-x" data-b="close" aria-label="Schließen">×</button>
      <img class="breathe-kora" src="${img('calm')}" alt="" />
      <h2>Kurz durchatmen</h2>
      <p>Eine Minute nur für dich. Such dir ein Muster aus – ich atme mit 🌿</p>
      <div class="breathe-pick">
        ${PATTERNS.map(
          (p) => `<button class="breathe-opt" data-b="go" data-id="${p.id}">
            <span>${p.icon}</span><strong>${p.name}</strong><small>${p.note}</small>
          </button>`
        ).join('')}
      </div>
      <p class="breathe-note">${done ? 'Punkte gab’s heute schon – atmen tut trotzdem gut 💛' : `Einmal am Tag gibt’s +${BREATHE_POINTS} P 🌿`}</p>
    </div>`;
  el.onclick = (e) => {
    const b = e.target.closest('[data-b]');
    if (!b) return;
    if (b.dataset.b === 'close') return closeBreathe();
    if (b.dataset.b === 'go') run(PATTERNS.find((p) => p.id === b.dataset.id), onDone);
  };
}

function run(p, onDone) {
  clear();
  const total = p.phases.reduce((a, [, s]) => a + s, 0) * p.rounds;
  el.innerHTML = `
    <div class="breathe-screen is-running">
      <button class="breathe-x" data-b="close" aria-label="Schließen">×</button>
      <div class="breathe-stage">
        <div class="breathe-ring"></div>
        <div class="breathe-ball"><img src="${img('calm')}" alt="" /></div>
      </div>
      <strong class="breathe-word">Mach’s dir bequem …</strong>
      <span class="breathe-count"></span>
      <small class="breathe-cheer">&nbsp;</small>
      <div class="breathe-bar"><i></i></div>
    </div>`;
  el.onclick = (e) => {
    if (e.target.closest('[data-b="close"]')) closeBreathe();
  };
  const ball = el.querySelector('.breathe-ball');
  const word = el.querySelector('.breathe-word');
  const count = el.querySelector('.breathe-count');
  const cheer = el.querySelector('.breathe-cheer');
  const bar = el.querySelector('.breathe-bar i');
  let t = 2000; // kurz ankommen
  const t0 = t;
  let round = 0;
  for (let r = 0; r < p.rounds; r++) {
    for (const [ph, sec] of p.phases) {
      later(() => {
        word.textContent = WORDS[ph];
        void ball.offsetWidth;
        ball.style.transition = `transform ${sec}s ease-in-out`;
        if (ph === 'in') ball.style.transform = 'scale(1.55)';
        if (ph === 'out') ball.style.transform = 'scale(1)';
        ball.dataset.phase = ph;
        navigator.vibrate?.(12);
        for (let i = 0; i < sec; i++) later(() => (count.textContent = String(sec - i)), i * 1000);
        if (ph === 'in') {
          round++;
          if (round > 1) cheer.textContent = CHEERS[(round + p.id.length) % CHEERS.length];
        }
      }, t);
      t += sec * 1000;
    }
  }
  bar.style.transition = `width ${total}s linear`;
  later(() => {
    void bar.offsetWidth; // erst messen, dann losfahren (sonst springt der Balken)
    bar.style.width = '100%';
  }, t0);
  later(() => finish(p, onDone), t + 300);
}

function finish(p, onDone) {
  const first = !breathedToday(loadState());
  el.innerHTML = `
    <div class="breathe-screen">
      <button class="breathe-x" data-b="close" aria-label="Schließen">×</button>
      <img class="breathe-kora" src="${img('love')}" alt="" />
      <h2>Gut gemacht 💛</h2>
      <p>${p.id === 'schlaf' ? 'Und jetzt: Handy weg, Augen zu. Schlaf gut 🌙' : 'Merkst du’s? Ein bisschen leichter als vorhin. Das kannst du immer machen – auch ohne mich.'}</p>
      ${first ? `<p class="breathe-reward">+${BREATHE_POINTS} P · Leben 🌿</p>` : ''}
      <div class="breathe-btns">
        <button class="set-btn" data-b="again">Nochmal</button>
        <button class="set-btn is-quiet" data-b="close">Fertig</button>
      </div>
    </div>`;
  el.onclick = (e) => {
    const b = e.target.closest('[data-b]');
    if (!b) return;
    if (b.dataset.b === 'close') closeBreathe();
    if (b.dataset.b === 'again') pick(onDone);
  };
  onDone?.(p);
}
