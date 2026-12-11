// Erzeugt public/kora/stoned.webp aus calm.webp (Joint, Rauch, glasige Augen).
// Aufruf: node tools/stoned-kora.cjs
const sharp = require('sharp');
const W = 292, H = 223, PAD = 60; // Platz oben/rechts für den Rauch
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W + PAD}" height="${H + PAD}">
  <g transform="translate(0 ${PAD})">
    <ellipse cx="103" cy="104" rx="25" ry="7" fill="#ff3b3b" opacity="0.28"/>
    <ellipse cx="185" cy="114" rx="23" ry="7" fill="#ff3b3b" opacity="0.28"/>
    <path d="M78 96 q25 -9 50 0" stroke="#6b3e22" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M162 107 q24 -9 46 2" stroke="#6b3e22" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <g transform="rotate(14 160 128)">
      <path d="M158 124 L222 119 L224 133 L158 134 Z" fill="#fbf7ef" stroke="#cfc6b6" stroke-width="1.5"/>
      <rect x="156" y="124" width="12" height="10" rx="2" fill="#d9a066"/>
      <path d="M222 119 L232 120 L233 131 L224 133 Z" fill="#7a4a2a"/>
      <circle cx="233" cy="125.5" r="6" fill="#ff7a1a"/>
      <circle cx="234" cy="125.5" r="3.2" fill="#ffd36b"/>
    </g>
    <g fill="none" stroke="#e8e8ee" stroke-linecap="round" opacity="0.85">
      <path d="M238 140 c-10 -14 12 -22 2 -38 c-9 -15 14 -22 6 -40" stroke-width="5"/>
      <path d="M246 122 c10 -12 -6 -22 6 -36 c10 -12 -4 -22 8 -36" stroke-width="3.5" opacity="0.7"/>
    </g>
    <g fill="#e8e8ee" opacity="0.75">
      <circle cx="252" cy="-8" r="11"/><circle cx="268" cy="-20" r="8"/><circle cx="238" cy="-24" r="7"/>
    </g>
  </g>
</svg>`;
(async () => {
  const base = await sharp('public/kora/calm.webp')
    .extend({ top: PAD, right: PAD, bottom: 0, left: 0, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await sharp(base).composite([{ input: Buffer.from(svg) }]).webp({ quality: 90 }).toFile('public/kora/stoned.webp');
  console.log('ok');
})();
