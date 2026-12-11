// Kapselbilder verschlüsseln.  Aufruf (PowerShell):
//   $env:KORA_PASS = 'das-passwort'; node tools/capsules.mjs; Remove-Item Env:KORA_PASS
//
// Bilder kommen nach design/capsules/ (wird NICHT hochgeladen).
//   Dateiname = Titel der Kapsel, z. B. "Uli im Pilzwald.jpg"
//   Beginnt der Name mit "selten-", ist es eine seltene Kapsel (kommt seltener).
// Ergebnis: public/capsules/ – nur verschlüsselte Daten mit zufälligen Namen.
// Ohne Passwort kann niemand Bilder, Titel oder Anzahl sehen.
import sharp from 'sharp';
import { webcrypto as crypto, createHash } from 'node:crypto';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const PASS = process.env.KORA_PASS;
if (!PASS) {
  console.error('Bitte zuerst das Passwort setzen:  $env:KORA_PASS = "…"');
  process.exit(1);
}

const SRC = 'design/capsules';
const OUT = 'public/capsules';
const ITER = 250000;

const b64 = (buf) => Buffer.from(buf).toString('base64');
const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
// Gleicher Dateiname → gleiche ID (damit gesammelte Kapseln nach neuem Befüllen erhalten bleiben)
const stable = (what, name, len) => createHash('sha256').update(`${what}:${PASS}:${name}`).digest('hex').slice(0, len);

const salt = rand(16);
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(PASS), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
  base,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt']
);
const encrypt = async (data) => {
  const iv = rand(12);
  return { iv, data: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data)) };
};

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const files = existsSync(SRC) ? (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp|gif|avif|tiff?)$/i.test(f)).sort() : [];
const items = [];
for (const f of files) {
  const img = await sharp(`${SRC}/${f}`).rotate().resize(900, 900, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  const enc = await encrypt(img);
  const file = `${stable('file', f, 16)}.bin`;
  await writeFile(`${OUT}/${file}`, enc.data);
  const raw = f.replace(/\.[^.]+$/, '');
  const rare = /^selten-/i.test(raw);
  items.push({ id: stable('id', raw.replace(/^selten-/i, ''), 10), file, iv: b64(enc.iv), title: raw.replace(/^selten-/i, '').trim(), rare });
  console.log(`${rare ? '★' : '·'} ${raw}`);
}

const index = await encrypt(new TextEncoder().encode(JSON.stringify({ items })));
await writeFile(
  `${OUT}/index.json`,
  JSON.stringify({ v: 1, salt: b64(salt), iter: ITER, iv: b64(index.iv), data: b64(index.data) })
);
console.log(`${items.length} Kapseln verschlüsselt → ${OUT}/`);
