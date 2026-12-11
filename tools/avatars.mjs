// Schneidet die Profilbilder quadratisch zu. Aufruf:  node tools/avatars.mjs
// Quellen liegen in design/avatars/, Ergebnis in public/avatars/<name>.webp
import sharp from 'sharp';

// [Datei, links, oben, Kantenlänge] – Ausschnitt um das Gesicht
const CROPS = {
  uli: ['uli.png', 30, 90, 540],
  jesse: ['jesse.webp', 90, 220, 400],
  laurin: ['laurin.webp', 140, 300, 300],
  hanna: ['hanna.webp', 300, 330, 360],
  alina: ['alina.webp', 70, 20, 420],
  charly: ['charly.webp', 120, 230, 880],
};

for (const [name, [file, left, top, size]] of Object.entries(CROPS)) {
  await sharp(`design/avatars/${file}`)
    .extract({ left, top, width: size, height: size })
    .resize(320, 320)
    .webp({ quality: 82 })
    .toFile(`public/avatars/${name}.webp`);
  console.log(name);
}
