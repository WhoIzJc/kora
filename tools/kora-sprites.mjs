// Schneidet die einzelnen Kora-Bilder aus dem Sprite-Sheet aus und
// entfernt den weißen Hintergrund. Aufruf:  node tools/kora-sprites.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const SHEET = 'design/kora-sheet.webp';
const OUT = 'public/kora';

// Grobe Bereiche im Sheet (x1, y1, x2, y2) – das Skript sucht darin den genauen Rand.
const cols5 = [0, 322, 622, 922, 1216, 1536];
const cells = [
  ...['cheer', 'neutral', 'starry', 'question', 'sad'].map((name, i) => ({ name, box: [cols5[i], 0, cols5[i + 1], 250] })),
  ...['surprised', 'wink', 'calm', 'grumpy', 'love'].map((name, i) => ({ name, box: [cols5[i], 250, cols5[i + 1], 486] })),
  { name: 'stand', box: [60, 486, 520, 1024] },
  { name: 'jump', box: [540, 486, 960, 1024] },
  { name: 'sleepy', box: [1000, 486, 1536, 1024] },
];

const WHITE = 236; // ab hier gilt ein Pixel als Hintergrund-Weiß
const SOLID = 185; // ab hier dunkler = sicher Teil der Figur

const { data, info } = await sharp(SHEET).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;

mkdirSync(OUT, { recursive: true });

for (const { name, box } of cells) {
  const [x1, y1, x2, y2] = box;
  const w = x2 - x1;
  const h = y2 - y1;
  const px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    data.copy(px, y * w * 4, ((y1 + y) * W + x1) * 4, ((y1 + y) * W + x2) * 4);
  }

  const minC = (i) => Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);

  // 1) Flood-Fill vom Rand: zusammenhängendes Weiß = Hintergrund
  const bg = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const i = stack.pop();
    if (bg[i] || minC(i) < WHITE) continue;
    bg[i] = 1;
    const x = i % w;
    const y = (i / w) | 0;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - w);
    if (y < h - 1) stack.push(i + w);
  }

  // 2) Hintergrund durchsichtig, Kanten weich (Weiß aus der Kante herausrechnen)
  const near = (i, r) => {
    const x = i % w;
    const y = (i / w) | 0;
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h && bg[yy * w + xx]) return true;
      }
    return false;
  };
  for (let i = 0; i < w * h; i++) {
    if (bg[i]) {
      px[i * 4 + 3] = 0;
      continue;
    }
    if (!near(i, 2)) continue;
    const m = minC(i);
    if (m <= SOLID) continue;
    const a = Math.max(0.05, (255 - m) / (255 - SOLID));
    for (let c = 0; c < 3; c++) {
      const v = (px[i * 4 + c] - 255 * (1 - a)) / a;
      px[i * 4 + c] = Math.max(0, Math.min(255, Math.round(v)));
    }
    px[i * 4 + 3] = Math.round(a * 255);
  }

  // 3) Auf den sichtbaren Bereich zuschneiden und als WebP speichern
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (px[(y * w + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
  const pad = 4;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const cw = Math.min(w, maxX + pad + 1) - left;
  const ch = Math.min(h, maxY + pad + 1) - top;

  await sharp(px, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: cw, height: ch })
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(`${OUT}/${name}.webp`);
  console.log(`${name}.webp  ${cw}×${ch}`);
}
