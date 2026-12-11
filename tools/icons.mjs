// Erzeugt die App-Icons aus Koras Gesicht. Aufruf:  node tools/icons.mjs
import sharp from 'sharp';

const FACE = 'public/kora/neutral.webp';
const BG = { r: 42, g: 36, b: 32, alpha: 1 }; // warmes Dunkelbraun

async function icon(size, file, faceShare) {
  const face = await sharp(FACE)
    .resize({ width: Math.round(size * faceShare), height: Math.round(size * faceShare), fit: 'inside' })
    .toBuffer();
  const meta = await sharp(face).metadata();
  await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([
      {
        input: face,
        left: Math.round((size - meta.width) / 2),
        top: Math.round((size - meta.height) / 2 + size * 0.03),
      },
    ])
    .png()
    .toFile(`public/${file}`);
  console.log(file);
}

await icon(180, 'apple-touch-icon.png', 0.86); // iPhone Home-Bildschirm
await icon(192, 'icon-192.png', 0.86);
await icon(512, 'icon-512.png', 0.86);
await icon(512, 'icon-maskable-512.png', 0.66); // mit Rand für runde Android-Icons
