// App-Icon-Varianten fürs iPhone (Shop → 📱 App-Icons).
// Nimmt Koras Gesicht aus public/icon-512.png (Hintergrund #2a2420 per Flood-Fill vom Rand entfernt)
// und legt es auf neue Hintergründe. Ausgabe: public/icons/<id>.png (180×180, apple-touch-icon).
//   node tools/app-icons.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const SRC = 'public/icon-512.png';
const OUT = 'public/icons';
const S = 512;

const BACKS = {
  rosa: grad('#ffb3c7', '#e8608c'),
  ozean: grad('#5fb4ff', '#1d4f9a'),
  mint: grad('#9ff0c8', '#1f9b6a'),
  lavendel: grad('#d4c2ff', '#7a55e0'),
  sonne: grad('#ffe07a', '#ff7a3d'),
  creme: grad('#fff6e8', '#ecd9bd'),
  nacht: `${grad('#2a3a7a', '#0b0f2a')}`.replace('</svg>', stars() + '</svg>'),
  regenbogen: `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ff7a7a"/><stop offset=".25" stop-color="#ffcf5a"/><stop offset=".5" stop-color="#7ee08a"/>
    <stop offset=".75" stop-color="#6ab8ff"/><stop offset="1" stop-color="#b48cff"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  gold: `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><defs><radialGradient id="g" cx=".35" cy=".3" r=".9">
    <stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#f2c23a"/><stop offset="1" stop-color="#9a6a08"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>${sparkles()}</svg>`,
};

function grad(a, b) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
}
function stars() {
  let s = '';
  for (let i = 0; i < 40; i++) {
    const x = (i * 197) % S, y = (i * 331) % S, r = 1 + ((i * 7) % 3);
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.4 + ((i * 13) % 6) / 10}"/>`;
  }
  return s;
}
function sparkles() {
  const pts = [[70, 80], [440, 110], [90, 430], [420, 420], [250, 40]];
  return pts.map(([x, y]) => `<path d="M${x} ${y - 18}L${x + 5} ${y - 5}L${x + 18} ${y}L${x + 5} ${y + 5}L${x} ${y + 18}L${x - 5} ${y + 5}L${x - 18} ${y}L${x - 5} ${y - 5}Z" fill="#fffbe0" opacity=".9"/>`).join('');
}

// Gesicht freistellen: alles, was vom Rand aus mit Hintergrundfarbe erreichbar ist, wird transparent
const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const bg = [42, 36, 32];
const near = (i) => Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) < 40;
const seen = new Uint8Array(S * S);
const stack = [];
for (let i = 0; i < S; i++) stack.push(i, (S - 1) * S + i, i * S, i * S + S - 1);
while (stack.length) {
  const p = stack.pop();
  if (seen[p] || !near(p * 4)) continue;
  seen[p] = 1;
  const x = p % S, y = (p / S) | 0;
  if (x > 0) stack.push(p - 1);
  if (x < S - 1) stack.push(p + 1);
  if (y > 0) stack.push(p - S);
  if (y < S - 1) stack.push(p + S);
}
for (let p = 0; p < S * S; p++) if (seen[p]) data[p * 4 + 3] = 0;
const face = await sharp(data, { raw: { width: S, height: S, channels: 4 } })
  .png()
  .toBuffer();

mkdirSync(OUT, { recursive: true });
for (const [id, svg] of Object.entries(BACKS)) {
  const full = await sharp(Buffer.from(svg)).composite([{ input: face }]).png().toBuffer();
  await sharp(full)
    .resize(180, 180)
    .png()
    .toFile(`${OUT}/${id}.png`);
}
await sharp(SRC).resize(180, 180).png().toFile(`${OUT}/classic.png`);
console.log('icons:', ['classic', ...Object.keys(BACKS)].join(', '));
