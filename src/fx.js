// ✨ Effekte über der App: Konfetti und Feuerwerk.
// Beides malt auf eine eigene Leinwand ganz oben und räumt sich danach selbst weg.
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const COLORS = ['#ffd43b', '#ff6b6b', '#4cc9f0', '#2ec27e', '#9775fa', '#ff8fb1', '#ffa94d'];

function layer(cls = '') {
  const cv = document.createElement('canvas');
  cv.className = `fx-layer ${cls}`;
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const size = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  window.addEventListener('resize', size);
  return { cv, ctx, done: () => (window.removeEventListener('resize', size), cv.remove()) };
}

// 🎉 Konfetti von oben (z. B. beim 1.0-Update, beim Jahresrückblick)
export function confetti({ count = 150, duration = 3200 } = {}) {
  if (reduced()) count = Math.round(count / 4);
  const { ctx, done } = layer();
  const W = innerWidth;
  const parts = Array.from({ length: count }, (_, i) => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.5,
    y: -20 - Math.random() * 120,
    vx: (Math.random() - 0.5) * 520,
    vy: 60 + Math.random() * 260,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 12,
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 8,
    c: COLORS[i % COLORS.length],
  }));
  const t0 = performance.now();
  let last = t0;
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const age = now - t0;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const fade = Math.max(0, Math.min(1, (duration - age) / 600));
    for (const p of parts) {
      p.vx *= 0.985;
      p.vy += 420 * dt;
      p.vy = Math.min(p.vy, 360);
      p.x += p.vx * dt + Math.sin(age / 220 + p.r) * 0.6;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.scale(1, Math.cos(p.r * 2));
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (age < duration) requestAnimationFrame(tick);
    else done();
  };
  requestAnimationFrame(tick);
}

// 🎆 Feuerwerk-Show: dunkler Himmel, Raketen steigen auf, Antippen zündet eine an der Stelle.
// title/sub: Text in der Mitte (z. B. „2027“) · onClose: wenn man schließt
export function fireworksShow({ title = '', sub = '', auto = true, onClose } = {}) {
  if (document.querySelector('.fw-show')) return;
  const wrap = document.createElement('div');
  wrap.className = 'fw-show';
  wrap.innerHTML = `
    <canvas class="fw-cv"></canvas>
    <div class="fw-text">${title ? `<strong>${title}</strong>` : ''}${sub ? `<small>${sub}</small>` : ''}</div>
    <p class="fw-hint">Tipp irgendwo hin – dann knallt’s da 🎆</p>
    <button class="fw-x" aria-label="Schließen">×</button>`;
  document.body.appendChild(wrap);
  document.body.classList.add('fw-open');
  const cv = wrap.querySelector('canvas');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0;
  const size = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  window.addEventListener('resize', size);
  let rockets = [], sparks = [], raf = 0, nextAuto = 0, closed = false;
  const launch = (tx, ty) => {
    const x = tx ?? W * (0.15 + Math.random() * 0.7);
    rockets.push({ x, y: H + 10, tx: x + (Math.random() - 0.5) * 40, ty: ty ?? H * (0.15 + Math.random() * 0.3), c: COLORS[Math.floor(Math.random() * COLORS.length)], t: 0 });
  };
  const burst = (r) => {
    const n = reduced() ? 24 : 70;
    const ring = Math.random() < 0.3;
    const c2 = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.1;
      const s = ring ? 190 : 60 + Math.random() * 200;
      sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.1 + Math.random() * 0.7, max: 1.8, c: i % 3 ? r.c : c2 });
    }
    navigator.vibrate?.(15);
  };
  const tick = (now) => {
    const dt = 1 / 60;
    ctx.fillStyle = 'rgba(8, 6, 24, 0.24)'; // Nachleuchten
    ctx.fillRect(0, 0, W, H);
    if (auto && now > nextAuto) {
      launch();
      nextAuto = now + 500 + Math.random() * 900;
    }
    for (const r of rockets) {
      r.t += dt;
      r.y += (r.ty - r.y) * 0.06 - 2;
      r.x += (r.tx - r.x) * 0.06;
      ctx.fillStyle = '#fff6d6';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
      if (r.y <= r.ty + 6 || r.t > 2.2) {
        r.done = true;
        burst(r);
      }
    }
    rockets = rockets.filter((r) => !r.done);
    for (const p of sparks) {
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 90 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;
    sparks = sparks.filter((p) => p.life > 0);
    if (!closed) raf = requestAnimationFrame(tick);
  };
  const close = () => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', size);
    wrap.classList.add('is-out');
    document.body.classList.remove('fw-open');
    setTimeout(() => wrap.remove(), 300);
    onClose?.();
  };
  wrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.fw-x')) return close();
    launch(e.clientX, e.clientY);
  });
  for (let i = 0; i < 3; i++) setTimeout(() => !closed && launch(), i * 250);
  raf = requestAnimationFrame(tick);
  return { close, setText: (t, s) => (wrap.querySelector('.fw-text').innerHTML = `${t ? `<strong>${t}</strong>` : ''}${s ? `<small>${s}</small>` : ''}`) };
}
