import { badgeOf } from './shop.js';
import { titleOf } from './achievements.js';
import { favsOf } from './capsules.js';
import { categories } from './categories.js';
import { statValue } from './profile.js';
import { rankInfo, RANK_DAYS } from './rank.js';
import { allTimePoints, recentPoints } from './store.js';
import { activeDays } from './profiles.js';
// Gemeinsamer Teil: Scoreboard + geteilte Tagesfotos über Supabase.
//
// Alles wird HIER auf dem Handy mit dem Gruppen-Passwort (dasselbe wie beim Kapselautomaten)
// verschlüsselt, bevor es hochgeht. Supabase speichert nur Datensalat.
// Jedes Handy meldet sich anonym an und darf nur seine eigenen Zeilen ändern (siehe supabase/setup.sql).
import { dayKey } from './store.js';
import { levelInfo } from './level.js';

// Öffentlicher Schlüssel – darf in der App stehen (Schutz kommt über die Regeln in setup.sql)
const URL_BASE = 'https://itqyrwzopwdzvzhitmgb.supabase.co';
const API_KEY = 'sb_publishable_U9YULwM6WvtTkSDMGRfJJg_KKRwo0ai';

const SESSION_KEY = 'kora-cloud-session';
const PASS_KEY = 'kora-capsule-pass';
const SALT = new TextEncoder().encode('kora-cloud-v1'); // anders als beim Automaten → eigener Schlüssel
const ITER = 250000;
export const PHOTO_DAYS = 14; // so lange stehen geteilte Fotos im Feed (gelöscht wird nichts mehr)
const PHOTO_SIDE = 720;

export const hasPass = () => {
  try {
    return Boolean(localStorage.getItem(PASS_KEY));
  } catch {
    return false;
  }
};

// ---------- Anmeldung (anonym, einmal pro Handy) ----------

let session = null;
function loadSession() {
  if (session) return session;
  try {
    session = JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    session = null;
  }
  return session;
}
function storeSession(s) {
  session = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600), uid: s.user?.id };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

async function auth(path, body) {
  const r = await fetch(`${URL_BASE}/auth/v1/${path}`, {
    method: 'POST',
    headers: { apikey: API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`auth ${r.status}`);
  return r.json();
}

let signingIn = null;
async function token() {
  const s = loadSession();
  if (s?.access_token && s.expires_at - 60 > Date.now() / 1000) return s;
  signingIn ||= (async () => {
    try {
      if (s?.refresh_token) {
        try {
          return storeSession(await auth('token?grant_type=refresh_token', { refresh_token: s.refresh_token }));
        } catch {
          // Refresh abgelaufen → neu anmelden (alte Zeile bleibt, wird beim Lesen nach Name zusammengeführt)
        }
      }
      return storeSession(await auth('signup', {}));
    } finally {
      signingIn = null;
    }
  })();
  return signingIn;
}

async function api(path, { method = 'GET', body, prefer, json = false } = {}) {
  const s = await token();
  const headers = { apikey: API_KEY, Authorization: `Bearer ${s.access_token}` };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers.Prefer = prefer;
  const r = await fetch(`${URL_BASE}/rest/v1/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw new Error(`api ${r.status}`);
  if (r.status === 204) return method === 'GET' ? [] : null;
  return method === 'GET' || json || prefer?.includes('return=representation') ? r.json() : null;
}

export { api };

// ---------- Speicher (Supabase Storage, supabase/update-6-sicher.sql) ----------
// Liefert true; 'missing' wenn der Bucket/die Regeln noch fehlen (Update 6 nicht ausgeführt)
export async function storagePut(bucket, path, text) {
  const s = await token();
  const r = await fetch(`${URL_BASE}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: { apikey: API_KEY, Authorization: `Bearer ${s.access_token}`, 'Content-Type': 'text/plain', 'x-upsert': 'true' },
    body: text,
  });
  if (r.ok) return true;
  if (r.status === 400 || r.status === 403 || r.status === 404) return 'missing';
  throw new Error(`storage ${r.status}`);
}
export async function storageGet(bucket, path) {
  const s = await token();
  const r = await fetch(`${URL_BASE}/storage/v1/object/authenticated/${bucket}/${path}`, {
    headers: { apikey: API_KEY, Authorization: `Bearer ${s.access_token}` },
  });
  if (r.ok) return r.text();
  if (r.status === 400 || r.status === 404) return null;
  throw new Error(`storage ${r.status}`);
}
export async function storageDelete(bucket, path) {
  const s = await token();
  await fetch(`${URL_BASE}/storage/v1/object/${bucket}/${path}`, {
    method: 'DELETE',
    headers: { apikey: API_KEY, Authorization: `Bearer ${s.access_token}` },
  }).catch(() => {});
}

// ---------- Tresor (Zeitkapsel 2030, Rot-Jagd) ----------
// Eine Zeile pro Gerät und Art; beim Lesen nach Name zusammengeführt (neueste gewinnt)
export async function vaultPut(kind, payload) {
  const s = await token();
  try {
    await api('vault?on_conflict=owner,kind', {
      method: 'POST',
      body: { owner: s.uid, kind, data: await seal(payload), updated_at: new Date().toISOString() },
      prefer: 'resolution=merge-duplicates,return=minimal',
    });
    return true;
  } catch (e) {
    if (/api 40[0-4]/.test(e.message)) return 'missing';
    throw e;
  }
}
export async function vaultAll(kind) {
  const rows = await api(`vault?select=owner,data,updated_at&kind=eq.${encodeURIComponent(kind)}&order=updated_at.asc`);
  const byName = new Map();
  for (const r of rows) {
    const d = await open(r.data).catch(() => null);
    if (!d?.name) continue;
    byName.set(String(d.name).trim().toLowerCase(), { ...d, owner: r.owner, at: r.updated_at });
  }
  return [...byName.values()];
}

// Datenbank-Funktion aufrufen (supabase/update-4-profile.sql)
export const rpc = (fn, args) => api(`rpc/${fn}`, { method: 'POST', body: args, json: true });

// 🔒 Profil-Status für den Rest der App (account.js füllt das)
// lost = dieses Handy besitzt sein Profil nicht mehr → nichts mehr hochladen
export const claimInfo = { lost: false };

// Supabase-Funktion aufrufen (angemeldet)
export async function callFunction(name, body) {
  const s = await token();
  const r = await fetch(`${URL_BASE}/functions/v1/${name}`, {
    method: 'POST',
    headers: { apikey: API_KEY, Authorization: `Bearer ${s.access_token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`fn ${r.status}`);
  return r.json();
}

export async function myId() {
  return (await token()).uid;
}

// ---------- Verschlüsselung ----------

export function deriveKey(secret, salt = SALT) {
  return crypto.subtle
    .importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey'])
    .then((base) =>
      crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: typeof salt === 'string' ? new TextEncoder().encode(salt) : salt, iterations: ITER, hash: 'SHA-256' },
        base,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      )
    );
}
// Schlüssel fürs Gruppen-Passwort (ohne es zu speichern – zum Prüfen)
export const groupKey = (pass) => deriveKey(pass);

let keyPromise = null;
let keyFor = null;
function cryptoKey() {
  const pass = localStorage.getItem(PASS_KEY);
  if (!pass) throw new Error('nopass');
  if (keyFor !== pass) {
    keyFor = pass;
    keyPromise = deriveKey(pass);
  }
  return keyPromise;
}

const toB64 = (buf) => {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function seal(obj, key = null) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key || (await cryptoKey()), new TextEncoder().encode(JSON.stringify(obj)));
  return `v1.${toB64(iv)}.${toB64(data)}`;
}

export async function open(text, key = null) {
  const [v, iv, data] = String(text).split('.');
  if (v !== 'v1') return null;
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(iv) }, key || (await cryptoKey()), fromB64(data));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    return null; // anderes Passwort / kaputt → ignorieren
  }
}

// ---------- Eigener Stand → Scoreboard ----------

export { streakOf } from './streak.js';
import { streakOf } from './streak.js';


function sumDays(state, days) {
  const d = new Date();
  let sum = 0;
  for (let i = 0; i < days; i++) {
    sum += Object.values(state.history[dayKey(d)] || {}).reduce((a, b) => a + b, 0);
    d.setDate(d.getDate() - 1);
  }
  return sum;
}

// Montag dieser Woche bis heute
export function weekPoints(state) {
  const back = (new Date().getDay() + 6) % 7;
  return sumDays(state, back + 1);
}

export function summary(state) {
  return {
    name: state.name.trim(),
    avatar: state.avatarOff ? null : state.avatarData || null,
    avatarOff: Boolean(state.avatarOff),
    total: state.totalPoints,
    level: levelInfo(state.totalPoints).level,
    week: weekPoints(state),
    weekStart: summaryWeekStart(),
    today: sumDays(state, 1),
    todayDay: dayKey(),
    streak: streakOf(state),
    capsules: Object.keys(state.capsules || {}).length,
    badge: badgeOf(state),
    title: titleOf(state),
    garf: state.garfPet ? true : undefined, // 🐱 (wird nur in Ulis Profil gezeigt)
    mj: state.mjMet ? true : undefined, // 🧑 Mini-Jesse (wird nur in Hannas Profil gezeigt)
    // 📱 TikTok-Main-Quest: Follower-Stand fürs Rennen / für Hanna als Managerin
    tt: state.tt?.start != null
      ? { n: state.tt.now, s: state.tt.start, d: state.tt.log?.at(-1)?.[0], at10k: state.tt.at10k || undefined, won: state.tt.won || undefined }
      : undefined,
    ttm: state.ttm?.jobs ? { jobs: state.ttm.jobs } : undefined,
    favs: favsOf(state),
    stats: Object.fromEntries(categories.map((c) => [c.id, statValue(allTimePoints(state)[c.id] || 0, c.statMax)])),
    rank: rankInfo(Object.values(recentPoints(state, RANK_DAYS)).reduce((a, b) => a + b, 0)).rank.id,
    days: activeDays(state),
    owned: { ...(state.capsules || {}) }, // { kapselId: Anzahl } – fürs Tauschen
  };
}

let lastPushed = '';
let pushTimer = null;
export function schedulePush(state) {
  if (!hasPass() || state.shareScore === false || !state.name || claimInfo.lost) return;
  const sum = summary(state);
  const sig = JSON.stringify(sum);
  if (sig === lastPushed) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    try {
      const s = await token();
      await api('members?on_conflict=id', {
        method: 'POST',
        body: { id: s.uid, data: await seal(sum), updated_at: new Date().toISOString() },
        prefer: 'resolution=merge-duplicates,return=minimal',
      });
      lastPushed = sig;
      cache.members = null; // beim nächsten Öffnen frisch laden
    } catch {
      // offline o. Ä. – beim nächsten Mal wieder
    }
  }, 2500);
}

export async function removeMe() {
  const s = await token();
  await api(`members?id=eq.${s.uid}`, { method: 'DELETE' });
  lastPushed = '';
  cache.members = null;
}

// ---------- Tagesfotos ----------

async function smallJpeg(blob) {
  const bmp = await createImageBitmap(blob);
  const scale = Math.min(1, PHOTO_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  const out = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('jpeg'))), 'image/jpeg', 0.72));
  return toB64(await out.arrayBuffer());
}

export async function sharePhoto(state, day, blob) {
  if (!hasPass() || !state.sharePhotos || !blob) return;
  const s = await token();
  const data = await seal({ name: state.name.trim(), img: await smallJpeg(blob) });
  await api('photos?on_conflict=owner,day', {
    method: 'POST',
    body: { owner: s.uid, day, data },
    prefer: 'resolution=merge-duplicates,return=minimal',
  });
  images.clear(); // eigenes Bild könnte sich geändert haben
  // Alte Fotos bleiben online (seit Update 6 – vorher wurden sie nach 14 Tagen gelöscht)
  cache.photos = null;
}

export async function unsharePhoto(day) {
  if (!loadSession()) return;
  const s = await token();
  const filter = day ? `&day=eq.${day}` : '';
  await api(`photos?owner=eq.${s.uid}${filter}`, { method: 'DELETE' });
  cache.photos = null;
}

// ---------- Lesen (mit kurzem Zwischenspeicher) ----------

export const cache = { members: null, photos: null, nameOf: new Map(), at: 0, loading: false, error: '', profiles: null };

// 🔒 Wer besitzt welches Profil? (Map name → uid | null). null = Tabelle gibt's (noch) nicht / offline
export async function loadProfiles() {
  try {
    const rows = await api('profiles?select=name,owner,claimed_at');
    cache.profiles = new Map(rows.map((r) => [r.name, r.owner]));
    cache.profilesAt = Date.now();
    cache.profileRows = rows;
    // Mehrere Geräte pro Profil (update-5) – fehlt die Tabelle, zählt nur der Besitzer
    const devs = await api('profile_devices?select=name,uid').catch(() => null);
    cache.profileDevices = devs ? devs.reduce((m, d) => m.set(d.name, (m.get(d.name) || new Set()).add(d.uid)), new Map()) : null;
  } catch (err) {
    if (/api 404/.test(err.message)) cache.profiles = false; // SQL-Update noch nicht eingespielt
  }
  return cache.profiles;
}

export async function refresh() {
  if (cache.loading) return;
  cache.loading = true;
  cache.error = '';
  try {
    const s = await token();
    const cutoff = dayKey(new Date(Date.now() - PHOTO_DAYS * 864e5));
    // Fotos erst ohne Bild laden (klein) – die Bilder kommen einzeln, wenn sie zu sehen sind
    const [rows, pics, profiles] = await Promise.all([
      api('members?select=id,data,updated_at&order=updated_at.desc'),
      api(`photos?select=id,owner,day&day=gte.${cutoff}&order=day.desc,created_at.desc&limit=200`),
      loadProfiles(),
    ]);
    // Nach Name zusammenführen (gleiche Person auf neuem Handy) – neuester Stand gewinnt
    const byName = new Map();
    const nameOf = new Map(); // uid → Name (auch für ältere Handys derselben Person)
    for (const r of rows) {
      const m = await open(r.data);
      if (!m?.name) continue;
      nameOf.set(r.id, m.name);
      const k = m.name.toLowerCase();
      if (byName.has(k)) continue;
      // Vergebenes Profil: nur Geräte, die dazugehören, zählen im Scoreboard (das zuletzt aktive gewinnt)
      const devs = cache.profileDevices?.get(k);
      if (profiles && profiles.get(k) && profiles.get(k) !== r.id && !devs?.has(r.id)) continue;
      // Woche/Heute nur zählen, wenn der Stand aus dieser Woche / von heute ist
      if (m.weekStart !== summaryWeekStart()) m.week = 0;
      if (m.todayDay !== dayKey()) m.today = 0;
      byName.set(k, { ...m, id: r.id, me: r.id === s.uid || Boolean(devs?.has(s.uid)), updated: r.updated_at });
    }
    cache.members = [...byName.values()];
    cache.nameOf = nameOf;
    const ids = pics.map((p) => p.id);
    const reacts = ids.length ? await api(`reactions?select=photo_id,owner,data&photo_id=in.(${ids.join(',')})`).catch(() => []) : [];
    const byPhoto = new Map();
    for (const r of reacts) {
      const d = await open(r.data);
      if (!REACTIONS.includes(d?.emoji)) continue;
      if (!byPhoto.has(r.photo_id)) byPhoto.set(r.photo_id, []);
      byPhoto.get(r.photo_id).push({ emoji: d.emoji, name: nameOf.get(r.owner) || d.name, me: r.owner === s.uid });
    }
    cache.photos = pics.map((p) => ({
      id: p.id,
      day: p.day,
      name: nameOf.get(p.owner) || images.get(p.id)?.name || '…',
      me: p.owner === s.uid,
      reactions: byPhoto.get(p.id) || [],
    }));
    cache.at = Date.now();
  } catch (err) {
    cache.error = err.message === 'nopass' ? 'nopass' : 'offline';
    cache.at = Date.now(); // erst in 30 s wieder versuchen – sonst Endlosschleife ohne Netz
  }
  cache.loading = false;
}

export const summaryWeekStart = () => dayKey(new Date(Date.now() - ((new Date().getDay() + 6) % 7) * 864e5));

export const stale = () => !cache.members || Date.now() - cache.at > 30000;

// ---------- Bilder einzeln nachladen ----------

const images = new Map(); // photoId → { name, img } (entschlüsselt, nur im Speicher)
const imageLoads = new Map();
export const photoImage = (id) => images.get(id);
export function loadPhotoImage(id) {
  if (images.has(id)) return Promise.resolve(images.get(id));
  if (!imageLoads.has(id)) {
    imageLoads.set(
      id,
      api(`photos?select=data&id=eq.${Number(id)}`)
        .then(async ([row]) => {
          const d = row && (await open(row.data));
          if (d?.img) images.set(id, d);
          return images.get(id);
        })
        .finally(() => imageLoads.delete(id))
    );
  }
  return imageLoads.get(id);
}

// ---------- Reaktionen ----------

export const REACTIONS = ['😂', '❤️', '🔥', '😳', '🦶'];

export async function react(state, photoId, emoji) {
  const s = await token();
  const photo = cache.photos?.find((p) => p.id === photoId);
  const mine = photo?.reactions.find((r) => r.me);
  if (!emoji || mine?.emoji === emoji) {
    // gleiche nochmal = zurücknehmen
    await api(`reactions?photo_id=eq.${Number(photoId)}&owner=eq.${s.uid}`, { method: 'DELETE' });
    if (photo) photo.reactions = photo.reactions.filter((r) => !r.me);
    return null;
  }
  if (!REACTIONS.includes(emoji)) return null;
  await api('reactions?on_conflict=photo_id,owner', {
    method: 'POST',
    body: { photo_id: Number(photoId), owner: s.uid, data: await seal({ emoji, name: state.name.trim() }), created_at: new Date().toISOString() },
    prefer: 'resolution=merge-duplicates,return=minimal',
  });
  if (photo) photo.reactions = [...photo.reactions.filter((r) => !r.me), { emoji, name: state.name.trim(), me: true }];
  return emoji;
}

// ---------- Postfach: Reaktionen auf eigene Fotos + Geschenke/Tausch ----------

export const inbox = { reactions: [], gifts: [], at: 0, loading: false };

export async function pollInbox(force = false) {
  if (!hasPass() || inbox.loading || (!force && Date.now() - inbox.at < 60000)) return false;
  inbox.loading = true;
  try {
    const s = await token();
    const [mine, gifts] = await Promise.all([
      api(`photos?select=id,day&owner=eq.${s.uid}`),
      api('gifts?select=id,sender,recipient,data,created_at&order=created_at.asc'),
    ]);
    const ids = mine.map((p) => p.id);
    const reacts = ids.length
      ? await api(`reactions?select=photo_id,owner,data,created_at&photo_id=in.(${ids.join(',')})&owner=neq.${s.uid}&order=created_at.desc`)
      : [];
    const list = [];
    for (const r of reacts) {
      const d = await open(r.data);
      if (REACTIONS.includes(d?.emoji)) list.push({ emoji: d.emoji, name: d.name, at: r.created_at, photo: r.photo_id, owner: r.owner, day: mine.find((p) => p.id === r.photo_id)?.day });
    }
    inbox.reactions = list;
    // Geschenke an meine anderen Geräte (Handy ↔ PC) zählen auch als „an mich“
    const myDevs = new Set([s.uid]);
    for (const set of cache.profileDevices?.values() || []) if (set.has(s.uid)) set.forEach((u) => myDevs.add(u));
    const g = [];
    for (const row of gifts) {
      const d = await open(row.data);
      if (!d?.kind) continue;
      g.push({ ...d, id: row.id, incoming: myDevs.has(row.recipient), sender: row.sender, recipient: row.recipient, at: row.created_at });
    }
    inbox.gifts = g;
    inbox.at = Date.now();
    return true;
  } catch {
    return false;
  } finally {
    inbox.loading = false;
  }
}

// Geschenk / Angebot / Rücksendung schicken
export async function sendGift(recipient, payload) {
  const s = await token();
  await api('gifts', {
    method: 'POST',
    body: { sender: s.uid, recipient, data: await seal(payload) },
    prefer: 'return=minimal',
  });
  inbox.at = 0;
}

// Zeile entfernen und zurückgeben, ob WIR sie entfernt haben (verhindert doppeltes Einlösen)
export async function takeGift(id) {
  const rows = await api(`gifts?id=eq.${Number(id)}`, { method: 'DELETE', prefer: 'return=representation' });
  inbox.gifts = inbox.gifts.filter((x) => x.id !== id);
  return Array.isArray(rows) && rows.length > 0;
}
