// ☁️ Spiel 6: Koras Wolkenhüpfer
// Kora hüpft von selbst – du schiebst sie mit dem Finger nach links/rechts auf die nächste Wolke.
// Je höher, desto mehr wird aus Tag Abendrot und dann Sternennacht.
//
// Wolken: ☁️ normal · 💨 wandernde (bewegt sich) · 🌫️ Hauchwolke (verpufft nach einem Hüpfer) · 🌈 Regenbogen (Super-Sprung)
// Punkte: 1 pro 10 m Höhe + 🍓 +3 / ⭐ +10 unterwegs.
// Sprunghöhe: v²/2g = 900²/3600 = 225 px, Wolkenabstand höchstens 175 px → immer erreichbar.
//
// 🧑 Mit Mini-Jesse (Hanna / Simulation): zweimal fängt er sie mit einer goldenen Wolke auf, wenn sie runterfällt,
// die Wolken sind etwas breiter und Hauchwolken kommen seltener.
const BASE = import.meta.env.BASE_URL;
const img = (m) => `${BASE}kora/${m}.webp`;

export const CLOUDS = {
  id: 'clouds',
  name: 'Wolkenhüpfer',
  icon: '☁️',
  hero: 'jump',
  text: 'Ich will bis zu den Sternen! Ich hüpfe von allein – schieb mich mit dem Finger auf die nächste Wolke. Nicht runterfallen!',
  legend: ['Finger = lenken', '🌈 = Super-Sprung', '🌫️ verpufft', '🍓 +3 · ⭐ +10'],
  unit: 'Punkte',
};

const G = 1800;
const JUMP = 900;
const SPRING = 1450;

function pop(field, text, px, py, bad) {
  const p = document.createElement('span');
  p.className = `game-pop ${bad ? 'is-bad' : ''}`;
  p.textContent = text;
  p.style.left = `${px}px`;
  p.style.top = `${py}px`;
  field.appendChild(p);
  setTimeout(() => p.remove(), 700);
}
function banner(field, text) {
  const b = document.createElement('div');
  b.className = 'hop-banner';
  b.textContent = text;
  field.appendChild(b);
  setTimeout(() => b.remove(), 1100);
}

export function runClouds(field, { hud, end, mj }) {
  field.insertAdjacentHTML(
    'beforeend',
    `<div class="cld-sky is-dusk"></div><div class="cld-sky is-night"></div>
     <div class="cld-sun"></div>
     <div class="cld-world"><div class="cld-ground"></div></div>
     <div class="cld-kora"><img src="${img('jump')}" alt="" draggable="false" /></div>
     <div class="hop-hint">Finger hin und her schieben = lenken</div>`
  );
  const world = field.querySelector('.cld-world');
  const koraEl = field.querySelector('.cld-kora');
  const koraImg = koraEl.firstElementChild;
  const dusk = field.querySelector('.cld-sky.is-dusk');
  const night = field.querySelector('.cld-sky.is-night');
  const sun = field.querySelector('.cld-sun');
  const W = () => field.clientWidth;
  const H = () => field.clientHeight;
  const KS = 64; // Koras Größe
  const BOTTOM = 90; // Boden-Insel: Oberkante (Welt-y)

  let x = W() / 2;
  let target = x;
  let y = BOTTOM; // Füße (Welt-y, nach oben positiv)
  let vy = JUMP;
  let cam = 0; // Welt-y am unteren Bildrand
  let maxY = y;
  let bonus = 0;
  let saves = mj ? 2 : 0;
  let squash = 0;
  let face = 'jump';
  let cheerUntil = 0;
  let over = false;
  let raf = 0;
  let plats = [];
  let items = [];
  let topY = BOTTOM;
  let lastMilestone = 0;

  const score = () => Math.floor((maxY - BOTTOM) / 40) + bonus; // 40 px = 10 m … 1 Punkt
  const meters = () => Math.floor((maxY - BOTTOM) / 4);
  const show = () => hud(`<span>☁️ ${score()}</span><span>${'💛'.repeat(saves)}</span><span>⬆️ ${meters()} m</span>`);
  show();

  const setFace = (m) => {
    if (face === m) return;
    face = m;
    koraImg.src = img(m);
  };

  // 🌬️ Ab 3000 m wird's windig: bis 4500 m langsam schwerer (k = 0 … 1), danach bleibt es so.
  // Schmalere Wolken (−30 %), größere Abstände (höchstens 200 px < 225 px Sprunghöhe), mehr Hauch- und Wanderwolken,
  // die schneller ziehen, weniger Regenbögen.
  const hard = (h) => Math.min(1, Math.max(0, (h - 12000) / 6000));
  const addPlat = (py, type, px, k = 0) => {
    const wide = mj ? 1.18 : 1;
    const w = Math.round((type === 'spring' ? 84 : type === 'weak' ? 78 : 92) * wide * (1 - 0.3 * k));
    const node = document.createElement('div');
    node.className = `cld-plat is-${type}`;
    node.style.width = `${w}px`;
    node.innerHTML = `<span class="cld-body"></span>${type === 'spring' ? '<i>🌈</i>' : ''}`;
    world.appendChild(node);
    const p = { x: px ?? 10 + Math.random() * (W() - w - 20), y: py, w, type, node, dir: Math.random() < 0.5 ? -1 : 1, v: (50 + Math.random() * 50) * (1 + 0.8 * k) };
    plats.push(p);
    // manchmal schwebt etwas Leckeres darüber
    if (type !== 'spring' && Math.random() < 0.22) {
      const star = Math.random() < 0.15;
      const it = document.createElement('span');
      it.className = 'cld-item';
      it.innerHTML = `<b>${star ? '⭐' : '🍓'}</b>`;
      world.appendChild(it);
      items.push({ x: p.x + w / 2, y: py + 70 + Math.random() * 60, pts: star ? 10 : 3, node: it });
    }
    return p;
  };

  // erste Wolken
  const spawnUpTo = (limit) => {
    while (topY < limit) {
      const h = topY - BOTTOM;
      const k = hard(h);
      const gap = Math.min(175, 70 + h / 45 + Math.random() * 45) + k * Math.random() * 25;
      topY += gap;
      const r = Math.random();
      const springP = 0.07 - 0.03 * k;
      const weakP = (Math.min(0.28, h / 9000) + 0.12 * k) * (mj ? 0.5 : 1);
      const moveP = Math.min(0.3, h / 6000) + 0.15 * k;
      const type = r < springP ? 'spring' : r < springP + weakP ? 'weak' : r < springP + weakP + moveP ? 'move' : 'cloud';
      // nach einer Hauchwolke sicherheitshalber eine normale dazwischen (die Hauchwolke darf nicht die einzige sein)
      addPlat(topY, type, undefined, k);
      if (type === 'weak') addPlat(topY + 10 + Math.random() * 30, 'cloud', undefined, k);
    }
  };
  spawnUpTo(BOTTOM + H() + 300);

  const move = (e) => {
    const r = field.getBoundingClientRect();
    target = Math.max(KS / 2 - 10, Math.min(W() - KS / 2 + 10, e.clientX - r.left));
    field.querySelector('.hop-hint')?.classList.add('is-gone');
  };
  field.addEventListener('pointerdown', move);
  field.addEventListener('pointermove', move);
  const keys = {};
  const key = (e) => {
    keys[e.key] = e.type === 'keydown';
  };
  document.addEventListener('keydown', key);
  document.addEventListener('keyup', key);

  const puff = (px, py, n = 6) => {
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i');
      d.className = 'cld-puff';
      d.style.left = `${px - 10 + Math.random() * 20}px`;
      d.style.bottom = `${py}px`;
      d.style.setProperty('--dx', `${(Math.random() - 0.5) * 70}px`);
      d.style.setProperty('--dy', `${-Math.random() * 20}px`);
      world.appendChild(d);
      setTimeout(() => d.remove(), 600);
    }
  };

  const bounce = (p) => {
    const spring = p.type === 'spring';
    vy = spring ? SPRING : JUMP;
    squash = 0.35;
    puff(x, p.y, spring ? 10 : 5);
    p.node.classList.remove('is-hit');
    void p.node.offsetWidth;
    p.node.classList.add('is-hit');
    if (spring) {
      cheerUntil = performance.now() + 700;
      if (!p.gold) pop(field, 'Juhuuu! 🌈', x, H() - (p.y - cam) - 90);
      navigator.vibrate?.(25);
      if (mj && !p.gold && Math.random() < 0.5) mj.say(['Flieg, Hanna, flieg! 🌈', 'Bis zu den Sternen! ✨'][Math.floor(Math.random() * 2)], 'starry', 1500);
    }
    if (p.type === 'weak') {
      p.gone = true;
      p.node.classList.add('is-poof');
      setTimeout(() => p.node.remove(), 350);
    }
  };

  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(40, now - last) / 1000;
    last = now;
    if (keys.ArrowLeft) target = Math.max(KS / 2, target - 420 * dt);
    if (keys.ArrowRight) target = Math.min(W() - KS / 2, target + 420 * dt);
    const px = x;
    x += (target - x) * Math.min(1, dt * 12);
    const lean = Math.max(-16, Math.min(16, (x - px) / (dt || 0.016) / 40));

    // Physik
    const prevY = y;
    vy -= G * dt;
    y += vy * dt;
    if (vy < 0) {
      for (const p of plats) {
        if (p.gone) continue;
        if (prevY >= p.y && y <= p.y && x > p.x - 14 && x < p.x + p.w + 14) {
          y = p.y;
          bounce(p);
          break;
        }
      }
      if (y <= BOTTOM && prevY >= BOTTOM && cam < 40) {
        y = BOTTOM;
        vy = JUMP;
        squash = 0.35;
      }
    }
    setFace(now < cheerUntil ? 'cheer' : vy < -800 ? 'surprised' : 'jump');
    squash *= Math.pow(0.001, dt);

    // wandernde Wolken
    for (const p of plats) {
      if (p.type !== 'move' || p.gone) continue;
      p.x += p.dir * p.v * dt;
      if (p.x < 6) {
        p.x = 6;
        p.dir = 1;
      }
      if (p.x > W() - p.w - 6) {
        p.x = W() - p.w - 6;
        p.dir = -1;
      }
    }

    // Kamera: Kora bleibt im unteren Teil des Bildes
    if (y - cam > H() * 0.5) cam = y - H() * 0.5;
    if (y > maxY) {
      maxY = y;
      show();
      const m = meters();
      if (m >= lastMilestone + 250) {
        lastMilestone = Math.floor(m / 250) * 250;
        if (lastMilestone === 3000) {
          banner(field, 'Jetzt wird’s windig! 🌬️');
          if (mj) mj.say('Ab hier wird’s wackelig – ich pass auf dich auf! 💛', 'proud', 2200);
        } else banner(field, `${lastMilestone} m! ${lastMilestone >= 1500 ? '🌟' : lastMilestone >= 1000 ? '🌙' : lastMilestone >= 500 ? '🌅' : '☁️'}`);
        if (mj && Math.random() < 0.7) mj.say(['Wahnsinn, so hoch! 😍', 'Ich seh dich kaum noch! 🔭', 'Weiter, weiter! 📣'][Math.floor(Math.random() * 3)], 'shout', 1500);
      }
    }
    spawnUpTo(cam + H() + 300);

    // Himmel je nach Höhe
    const h = maxY - BOTTOM;
    dusk.style.opacity = Math.min(1, Math.max(0, (h - 1200) / 1600));
    night.style.opacity = Math.min(1, Math.max(0, (h - 3200) / 1800));
    sun.style.transform = `translate3d(0, ${Math.min(260, cam * 0.06)}px, 0)`;

    // Sachen einsammeln
    for (const it of items) {
      if (it.got) continue;
      if (Math.abs(it.x - x) < 34 && it.y > y - 10 && it.y < y + KS + 10) {
        it.got = true;
        bonus += it.pts;
        it.node.classList.add('is-got');
        pop(field, `+${it.pts}`, it.x, H() - (it.y - cam) - 30);
        setTimeout(() => it.node.remove(), 300);
        show();
      }
    }

    // runtergefallen?
    if (y < cam - 80 && !over) {
      if (saves > 0) {
        // 🧑 Jesse schiebt eine goldene Wolke drunter
        saves--;
        const p = addPlat(cam + 30, 'gold', Math.max(6, Math.min(W() - 110, x - 55)));
        p.node.insertAdjacentHTML('beforeend', '<i>💛</i>');
        y = p.y;
        bounce({ ...p, type: 'spring', gold: true });
        pop(field, 'Jesse fängt dich! 💛', x, H() - 140);
        p.node.classList.add('is-hit');
        setTimeout(() => {
          p.gone = true;
          p.node.classList.add('is-poof');
        }, 600);
        mj.say(saves ? 'Hab dich! 🫶 Einmal kann ich noch.' : 'Puh! Das war meine letzte goldene Wolke 😅', 'proud', 2000);
        show();
      } else {
        over = true;
        setFace('surprised');
        navigator.vibrate?.(120);
        const s = score();
        setTimeout(
          () =>
            end(s, {
              fail: true,
              line: s >= 120 ? 'Ich hab die Sterne berührt! 🌟' : s >= 50 ? 'So hoch war ich noch nie! ☁️😍' : s >= 20 ? 'Huii, das war schön! Nochmal? 🥰' : 'Ups … zu weit daneben 😅',
            }),
          700
        );
        return;
      }
    }

    // zeichnen
    world.style.transform = `translate3d(0, ${cam}px, 0)`;
    koraEl.style.transform = `translate3d(${x - KS / 2}px, ${-(y - cam)}px, 0) rotate(${lean}deg) scale(${1 + squash * 0.5}, ${1 - squash * 0.5})`;
    for (const p of plats) if (!p.gone || p.type === 'weak') p.node.style.transform = `translate3d(${p.x}px, ${-p.y}px, 0)`;
    for (const it of items) if (!it.got) it.node.style.transform = `translate3d(${it.x - 13}px, ${-(it.y + Math.sin(now / 250 + it.x) * 4)}px, 0)`;

    // Aufräumen
    plats = plats.filter((p) => {
      if (p.y < cam - 120) {
        p.node.remove();
        return false;
      }
      return true;
    });
    items = items.filter((it) => {
      if (it.y < cam - 120 || it.got) {
        if (!it.got) it.node.remove();
        return false;
      }
      return true;
    });
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    over = true;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', key);
    document.removeEventListener('keyup', key);
  };
}
