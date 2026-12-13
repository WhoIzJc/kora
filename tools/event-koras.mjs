// Event-Koras: schneidet das Weihnachts-Board aus und bereitet die Saison-Koras vor.
// Aufruf: node tools/event-koras.mjs   (Quellen in design/events/, gitignored)
// Ergebnis: public/kora/xmas/*.webp und public/kora/event/*.webp
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const SRC = 'design/events';
mkdirSync('public/kora/xmas', { recursive: true });
mkdirSync('public/kora/event', { recursive: true });

// --- Weihnachts-Board: Figuren über die Transparenz trennen ---
// Grobe Zellen (Mitte jeder Figur) – kleine Deko-Teile (Sterne, Herzen …) werden der nächsten Figur zugeordnet.
const CELLS = [
  ['stand', 220, 310],
  ['neutral', 544, 110], ['cheer', 774, 110], ['starry', 990, 110], ['surprised', 1210, 110], ['wink', 1428, 110],
  ['love', 536, 314], ['calm', 768, 314], ['grumpy', 988, 314], ['sad', 1202, 314], ['question', 1422, 314],
  ['idea', 532, 510], ['reindeer', 766, 510], ['hearteyes', 986, 512], ['sleepy', 1208, 516], ['dizzy', 1422, 514],
  ['cocoa', 146, 822], ['snowball', 440, 812], ['tree', 750, 810], ['sled', 1068, 824], ['gift', 1376, 822],
];
const FULL = ['stand', 'cocoa', 'snowball', 'tree', 'sled', 'gift'];

const { data, info } = await sharp(`${SRC}/src-78.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const label = new Int32Array(W * H).fill(-1);
const comps = [];
for (let i = 0; i < W * H; i++) {
  if (label[i] !== -1 || data[i * 4 + 3] < 12) continue;
  const id = comps.length;
  const c = { sx: 0, sy: 0, n: 0, x1: W, y1: H, x2: 0, y2: 0 };
  const st = [i];
  label[i] = id;
  while (st.length) {
    const j = st.pop();
    const x = j % W, y = (j / W) | 0;
    c.sx += x; c.sy += y; c.n++;
    if (x < c.x1) c.x1 = x; if (y < c.y1) c.y1 = y; if (x > c.x2) c.x2 = x; if (y > c.y2) c.y2 = y;
    for (const [k, ok] of [[j - 1, x > 0], [j + 1, x < W - 1], [j - W, y > 0], [j + W, y < H - 1]]) {
      if (ok && label[k] === -1 && data[k * 4 + 3] >= 12) { label[k] = id; st.push(k); }
    }
  }
  comps.push(c);
}
// Jede Komponente → nächste Zelle (nach Schwerpunkt)
const owner = comps.map((c) => {
  const cx = c.sx / c.n, cy = c.sy / c.n;
  let best = 0, bd = Infinity;
  CELLS.forEach(([, x, y], k) => { const d = (x - cx) ** 2 + (y - cy) ** 2; if (d < bd) { bd = d; best = k; } });
  return c.n < 25 || ((c.x2 - c.x1) < 14 && (c.y2 - c.y1) < 14 && c.n < 120) ? -1 : best; // Staubkörnchen weg
});
for (let k = 0; k < CELLS.length; k++) {
  const mine = comps.map((c, i) => (owner[i] === k ? c : null)).filter(Boolean);
  const x1 = Math.max(0, Math.min(...mine.map((c) => c.x1)) - 4), y1 = Math.max(0, Math.min(...mine.map((c) => c.y1)) - 4);
  const x2 = Math.min(W - 1, Math.max(...mine.map((c) => c.x2)) + 4), y2 = Math.min(H - 1, Math.max(...mine.map((c) => c.y2)) + 4);
  const w = x2 - x1 + 1, h = y2 - y1 + 1;
  const px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const si = (y1 + y) * W + (x1 + x);
      const l = label[si];
      if (l === -1 || owner[l] !== k) continue;
      data.copy(px, (y * w + x) * 4, si * 4, si * 4 + 4);
    }
  const name = CELLS[k][0];
  const full = FULL.includes(name);
  await sharp(px, { raw: { width: w, height: h, channels: 4 } })
    .resize(full ? 420 : 300, full ? 560 : 300, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(`public/kora/xmas/${name}.webp`);
  console.log('xmas', name, w, h);
}

// --- Einzelne Event-Koras (schon freigestellt): nur zuschneiden + verkleinern ---
const SINGLES = { 'src-71': 'easter', 'src-72': 'halloween', 'src-73': 'spring', 'src-74': 'summer', 'src-75': 'autumn', 'src-76': 'cozy', 'src-77': 'lazy' };
for (const [src, name] of Object.entries(SINGLES)) {
  await sharp(`${SRC}/${src}.webp`).trim({ threshold: 1 }).resize(460, 560, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 90 }).toFile(`public/kora/event/${name}.webp`);
  console.log('event', name);
}
