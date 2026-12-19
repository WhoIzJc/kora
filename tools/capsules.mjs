// Kapselbilder verschlüsseln.  Aufruf (PowerShell):
//   Super Kapselautomat:        $env:KORA_PASS = 'das-passwort'; node tools/capsules.mjs; Remove-Item Env:KORA_PASS
//   Super Super Kapselautomat:  $env:KORA_PASS = 'das-passwort'; node tools/capsules.mjs 2; Remove-Item Env:KORA_PASS
//
// Bilder kommen nach design/capsules/ bzw. design/capsules2/ (wird NICHT hochgeladen), Titel/Seltenheit siehe unten.
// Ergebnis: public/capsules/ bzw. public/capsules-ss/ – nur verschlüsselte Daten mit zufälligen Namen.
// Die IDs des zweiten Automaten werden anders abgeleitet → nie gleich wie im ersten (Tauschen über beide hinweg).
// Ohne Passwort kann niemand Bilder, Titel oder Anzahl sehen.
import sharp from 'sharp';
import { webcrypto as crypto, createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const PASS = process.env.KORA_PASS;
if (!PASS) {
  console.error('Bitte zuerst das Passwort setzen:  $env:KORA_PASS = "…"');
  process.exit(1);
}

const MACHINE = process.argv[2] === '2' ? 2 : 1;
const SRC = MACHINE === 2 ? 'design/capsules2' : 'design/capsules';
const OUT = MACHINE === 2 ? 'public/capsules-ss' : 'public/capsules';
const SALT_ID = MACHINE === 2 ? 'id2' : 'id';
const SALT_FILE = MACHINE === 2 ? 'file2' : 'file';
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

// Zweiter Automat: Passwort muss zum ersten passen (sonst könnte die App ihn nicht öffnen) – vor dem Löschen prüfen
if (MACHINE === 2 && existsSync('public/capsules/index.json')) {
  const meta = JSON.parse(await readFile('public/capsules/index.json', 'utf8'));
  const check = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: Buffer.from(meta.salt, 'base64'), iterations: meta.iter, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  try {
    await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(meta.iv, 'base64') }, check, Buffer.from(meta.data, 'base64'));
  } catch {
    console.error('Falsches Passwort – passt nicht zum Super Kapselautomaten. Nichts geändert.');
    process.exit(1);
  }
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

// Liste: design/capsules/kapseln.json  →  [{ file, title, rarity, rotate? }]
//   rarity: haeufig | selten | episch | legendaer
// Ohne Liste: Dateiname = Titel, Präfix "selten-"/"episch-"/"legendaer-" = Seltenheit.
const RARITIES = ['haeufig', 'selten', 'episch', 'legendaer'];
const MARK = { haeufig: '·', selten: '★', episch: '◆', legendaer: '👑' };
let list;
if (existsSync(`${SRC}/kapseln.json`)) {
  list = JSON.parse(await readFile(`${SRC}/kapseln.json`, 'utf8'));
} else {
  const files = existsSync(SRC) ? (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp|gif|avif|tiff?)$/i.test(f)).sort() : [];
  list = files.map((f) => {
    const raw = f.replace(/\.[^.]+$/, '');
    const m = raw.match(/^(selten|episch|legendaer)-/i);
    return { file: f, title: raw.replace(/^(selten|episch|legendaer)-/i, '').trim(), rarity: m ? m[1].toLowerCase() : 'haeufig' };
  });
}

const items = [];
for (const c of list) {
  if (!RARITIES.includes(c.rarity)) throw new Error(`Unbekannte Seltenheit "${c.rarity}" bei ${c.file}`);
  let img = sharp(`${SRC}/${c.file}`).rotate();
  if (c.rotate) img = sharp(await img.toBuffer()).rotate(c.rotate);
  const buf = await img.resize(900, 900, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  const enc = await encrypt(buf);
  const file = `${stable(SALT_FILE, c.file, 16)}.bin`;
  await writeFile(`${OUT}/${file}`, enc.data);
  // focus: [x%, y%] – welcher Bildteil im quadratischen Sammlungs-Feld zu sehen ist
  const item = { id: stable(SALT_ID, c.file, 10), file, iv: b64(enc.iv), title: c.title, rarity: c.rarity };
  if (c.set) item.set = String(c.set);
  if (Array.isArray(c.focus)) item.focus = c.focus.map((n) => Math.max(0, Math.min(100, Number(n) || 0)));
  // px: verpixelte 10 × 10-Version (Vorschau, Tauschen) – liegt mit in der verschlüsselten Liste
  {
    const { width: w, height: h } = await sharp(buf).metadata();
    const side = Math.min(w, h);
    const [fx, fy] = item.focus || [50, 50];
    const left = Math.round(((w - side) * fx) / 100);
    const top = Math.round(((h - side) * fy) / 100);
    const px = await sharp(buf).extract({ left, top, width: side, height: side }).resize(10, 10).png().toBuffer();
    item.px = `data:image/png;base64,${b64(px)}`;
  }
  items.push(item);
  console.log(`${MARK[c.rarity]} ${c.file}`);
}

const index = await encrypt(new TextEncoder().encode(JSON.stringify({ items })));
await writeFile(
  `${OUT}/index.json`,
  JSON.stringify({ v: 1, salt: b64(salt), iter: ITER, iv: b64(index.iv), data: b64(index.data) })
);
console.log(`${items.length} Kapseln verschlüsselt → ${OUT}/`);
