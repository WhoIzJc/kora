// 🥞 Spiel 5: Pfannkuchen-Turm
// Ein Pfannkuchen gleitet hin und her – Tippen lässt ihn fallen. Was über den Turm hinausragt, fällt ab.
// Genau getroffen (höchstens 6 px daneben) = perfekt: nichts fällt ab und es gibt eine Erdbeere 🍓.
// Drei perfekte hintereinander → der Pfannkuchen wird wieder etwas breiter.
// Es wird mit jedem Pfannkuchen schneller (150 px/s + 7 pro Pfannkuchen, höchstens 430).
//
// 🧑 Mit Mini-Jesse (Hanna / Simulation): „perfekt“ schon ab 12 px, 15 % langsamer,
// und einmal pro Runde fängt er einen Pfannkuchen auf, der komplett danebengegangen wäre.
const BASE = import.meta.env.BASE_URL;
const img = (m) => `${BASE}kora/${m}.webp`;

const H = 18; // Höhe eines Pfannkuchens
const PLATE = 70; // Abstand des Tellers vom unteren Rand
const HOVER = 46; // so hoch über dem Turm gleitet der nächste
const TOL = 6;

export const STACK = {
  id: 'stack',
  name: 'Pfannkuchen-Turm',
  icon: '🥞',
  hero: 'cheer',
  text: 'Ich hab Hunger! Tipp, damit der Pfannkuchen fällt. Was übersteht, fällt runter – genau treffen gibt Erdbeeren 🍓',
  legend: ['Tippen = fallen lassen', '🍓 = genau getroffen', 'wird immer schneller'],
  unit: 'Pfannkuchen',
};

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

export function runStack(field, { hud, end, mj }) {
  const W = () => field.clientWidth;
  const startW = Math.min(200, Math.round(W() * 0.52));
  const tol = mj ? 12 : TOL;
  field.insertAdjacentHTML(
    'beforeend',
    `<div class="stk-bg is-kitchen"><span class="stk-window"></span></div><div class="stk-bg is-sky"></div><div class="stk-bg is-space"></div>
     <div class="stk-world"><div class="stk-counter"></div><div class="stk-plate"></div></div>
     <img class="stk-kora" src="${img('cheer')}" alt="" draggable="false" />`
  );
  const world = field.querySelector('.stk-world');
  const sky = field.querySelector('.stk-bg.is-sky');
  const space = field.querySelector('.stk-bg.is-space');
  const butter = document.createElement('i');
  butter.className = 'stk-butter';
  // 🌤️ Je höher der Turm, desto mehr verschwindet die Küche: erst Himmel, dann Weltall
  const scenery = () => {
    sky.style.opacity = Math.min(1, Math.max(0, (score - 6) / 12));
    space.style.opacity = Math.min(1, Math.max(0, (score - 24) / 14));
  };
  const kora = field.querySelector('.stk-kora');
  const slot = (i) => PLATE + 10 + i * H; // Unterkante des i-ten Pfannkuchens (0 = unterster)

  const cake = (x, w, i, cls = '') => {
    const d = document.createElement('div');
    d.className = `stk-cake ${cls}`;
    d.style.width = `${w}px`;
    d.style.left = `${x}px`;
    d.style.bottom = `${slot(i)}px`;
    world.appendChild(d);
    return d;
  };

  const stack = [{ x: (W() - startW) / 2, w: startW }];
  cake(stack[0].x, startW, 0).appendChild(butter);
  let score = 0;
  let perfects = 0;
  let streak = 0;
  let saves = mj ? 1 : 0;
  let dropping = false;
  let over = false;
  let paused = false;
  let face = 0;
  let cur = null;
  let raf = 0;

  const show = () => hud(`<span>🥞 ${score}</span><span>${saves ? '💛' : ''}</span><span>🍓 ${perfects}</span>`);
  show();
  const setFace = (m, ms = 700) => {
    kora.src = img(m);
    clearTimeout(face);
    face = setTimeout(() => !over && (kora.src = img('cheer')), ms);
  };
  const speed = () => (mj ? 0.85 : 1) * Math.min(430, 150 + score * 7);
  const camera = () => {
    const top = slot(stack.length) + HOVER + 40;
    const off = Math.max(0, top - field.clientHeight * 0.58);
    world.style.transform = `translateY(${off}px)`;
  };

  const spawn = () => {
    const top = stack[stack.length - 1];
    const fromLeft = score % 2 === 0;
    cur = { w: top.w, x: fromLeft ? -top.w * 0.3 : W() - top.w * 0.7, dir: fromLeft ? 1 : -1 };
    cur.el = cake(cur.x, cur.w, stack.length, 'is-moving');
    cur.el.style.left = '0px';
    cur.el.style.bottom = `${slot(stack.length) + HOVER}px`;
    cur.el.style.transform = `translateX(${cur.x}px)`;
    camera();
  };

  const fallOff = (x, w, i, dir) => {
    if (w < 1) return;
    const d = cake(x, w, i, 'is-cut');
    d.style.setProperty('--dir', dir);
    setTimeout(() => d.remove(), 900);
  };

  const finish = () => {
    over = true;
    kora.src = img('surprised');
    navigator.vibrate?.(120);
    setTimeout(
      () =>
        end(score, {
          line:
            score >= 40 ? 'Der Turm reicht bis zum Mond! 🌙🥞'
              : score >= 25 ? 'Wahnsinn! Ich ess die nächsten drei Wochen Pfannkuchen 🤤'
              : score >= 12 ? `Leckerer Turm! ${perfects ? `Und ${perfects}× genau getroffen 🍓` : '🥞'}`
              : 'Oh nein, der ist umgekippt … Nochmal? 😅',
        }),
      800
    );
  };

  const resolve = () => {
    const top = stack[stack.length - 1];
    const i = stack.length;
    const off = cur.x - top.x;
    let left = Math.max(cur.x, top.x);
    let right = Math.min(cur.x + cur.w, top.x + top.w);
    const py = field.clientHeight - (slot(i) - parseFloat(world.style.transform.slice(11) || 0)) - 60;
    let placed;
    if (Math.abs(off) <= tol) {
      // 🍓 Perfekt
      streak++;
      perfects++;
      let x = top.x;
      let w = top.w;
      if (streak % 3 === 0 && w < startW) {
        const grow = Math.min(12, startW - w);
        x = Math.max(0, x - grow / 2);
        w += grow;
      }
      placed = { x, w };
      pop(field, 'Perfekt! 🍓', x + w / 2, py);
      if (streak >= 3) banner(field, `Perfekt ×${streak}! 🍯`);
      setFace('starry');
      navigator.vibrate?.(20);
      if (mj && streak === 3) mj.say('Drei perfekte! Du bist ein Profi 🤩', 'starry');
    } else if (right - left <= 0) {
      if (saves > 0) {
        // 🧑 Jesse fängt ihn auf und legt ihn mittig drauf
        saves--;
        streak = 0;
        placed = { x: top.x, w: top.w };
        pop(field, 'Jesse fängt ihn! 💛', top.x + top.w / 2, py);
        mj.say('Hab ihn! 🫶 Das war mein einziger Fang – ab jetzt bist du dran 😅', 'proud');
      } else {
        cur.el.remove();
        fallOff(cur.x, cur.w, i, off > 0 ? 1 : -1);
        return finish();
      }
    } else {
      streak = 0;
      placed = { x: left, w: right - left };
      if (off > 0) fallOff(right, cur.x + cur.w - right, i, 1);
      else fallOff(cur.x, left - cur.x, i, -1);
      navigator.vibrate?.(10);
    }
    cur.el.remove();
    const d = cake(placed.x, placed.w, i, 'is-land');
    d.appendChild(butter);
    if (Math.abs(off) <= tol) {
      d.insertAdjacentHTML('beforeend', `<i class="stk-berry" style="left:${20 + Math.random() * 60}%">🍓</i><i class="stk-syrup" style="${Math.random() < 0.5 ? 'left' : 'right'}:${12 + Math.random() * 25}%"></i><i class="stk-flash"></i>`);
    }
    stack.push(placed);
    score++;
    show();
    scenery();
    if (score % 10 === 0) {
      banner(field, `${score}! ${score >= 40 ? '🌙' : score >= 30 ? '🚀' : score >= 20 ? '☁️' : '😋'}`);
      setFace('jump', 900);
    }
    if (placed.w < 6) return finish();
    dropping = false;
    spawn();
  };

  const drop = (e) => {
    if (e?.target?.closest?.('.game-quit, .game-confirm')) return;
    e?.preventDefault?.();
    if (dropping || over || paused || !cur) return;
    dropping = true;
    cur.el.classList.add('is-drop');
    cur.el.style.bottom = `${slot(stack.length)}px`;
    setTimeout(resolve, 100);
  };
  field.addEventListener('pointerdown', drop);
  const key = (e) => {
    if (e.code === 'Space' || e.key === 'ArrowDown') drop(e);
  };
  document.addEventListener('keydown', key);
  field.__pause = (on) => {
    paused = on;
  };

  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(40, now - last) / 1000;
    last = now;
    if (cur && !dropping && !over && !paused) {
      cur.x += cur.dir * speed() * dt;
      const min = -cur.w * 0.3;
      const max = W() - cur.w * 0.7;
      if (cur.x < min) {
        cur.x = min;
        cur.dir = 1;
      }
      if (cur.x > max) {
        cur.x = max;
        cur.dir = -1;
      }
      cur.el.style.transform = `translateX(${cur.x}px)`;
    }
    raf = requestAnimationFrame(tick);
  };
  spawn();
  raf = requestAnimationFrame(tick);
  return () => {
    over = true;
    cancelAnimationFrame(raf);
    clearTimeout(face);
    document.removeEventListener('keydown', key);
  };
}
