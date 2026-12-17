// ☁️ Foto-Sicherung: jedes Foto des Tages landet verschlüsselt in Supabase Storage (supabase/update-6-sicher.sql).
// – Schlüssel: state.photoKey (zufällig, einmal pro Profil). Er reist im Spielstand mit, der selbst
//   verschlüsselt gesichert wird – mit dem Code kommt man also auch an die Fotos.
// – state.photoSafe = { 'JJJJ-MM-TT': 1 } – was schon oben liegt (gleicht sich zwischen Geräten ab).
// – Fehlt ein Foto auf dem Handy (neues Handy, Safari hat aufgeräumt), wird es beim Anzeigen
//   automatisch aus der Sicherung zurückgeholt.
// – Für die Sicherung wird das Bild auf max. 1080 px verkleinert (≈ 150 KB), damit der Speicher lange reicht.
import { storagePut, storageGet, storageDelete, seal, open } from './cloud.js';
import { getClaim, profileKey } from './account.js';
import { loadPhoto, savePhoto, setPhotoRestore } from './photos.js';
import { loadState, saveState } from './store.js';

const BUCKET = 'kora-backup';
const SIDE = 1080;
const PER_RUN = 12; // so viele alte Fotos pro Durchgang nachsichern
export const backupStatus = { missing: false, busy: false, error: false };

const toB64 = (buf) => {
  let s = '';
  const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

// Nur, wenn dieses Gerät wirklich zum Profil gehört (sonst lässt der Server eh nichts zu)
function owner(state) {
  if (import.meta.env.DEV) return null; // lokaler Test am PC: nichts hochladen
  const c = getClaim();
  const name = profileKey(state?.name);
  return c?.ok && name && c.name === name ? name : null;
}

async function keyOf(state) {
  let s = state;
  if (!s.photoKey) {
    s = loadState();
    if (!s.photoKey) {
      s.photoKey = toB64(crypto.getRandomValues(new Uint8Array(32)));
      saveState(s);
    }
    state.photoKey = s.photoKey;
  }
  return crypto.subtle.importKey('raw', fromB64(s.photoKey), 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function smaller(blob) {
  const bmp = await createImageBitmap(blob);
  const scale = Math.min(1, SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  const out = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('jpeg'))), 'image/jpeg', 0.78));
  return toB64(await out.arrayBuffer());
}

// Ein Foto sichern → true / false
export async function backupPhoto(day, blob) {
  const state = loadState();
  const name = owner(state);
  if (!name || !blob || backupStatus.missing) return false;
  try {
    const data = await seal({ day, img: await smaller(blob) }, await keyOf(state));
    const r = await storagePut(BUCKET, `${name}/${day}`, data);
    if (r === 'missing') {
      backupStatus.missing = true;
      return false;
    }
    const s = loadState();
    s.photoSafe = { ...(s.photoSafe || {}), [day]: 1 };
    saveState(s);
    backupStatus.error = false;
    return true;
  } catch {
    backupStatus.error = true;
    return false;
  }
}

// Alles nachsichern, was noch fehlt (beim Start / Zurückkehren)
export async function backupSweep() {
  if (backupStatus.busy) return 0;
  const state = loadState();
  if (!owner(state)) return 0;
  backupStatus.busy = true;
  let n = 0;
  try {
    const open_ = (state.photoDays || []).filter((d) => !state.photoSafe?.[d]).sort().reverse().slice(0, PER_RUN);
    for (const day of open_) {
      const blob = await loadPhoto(day).catch(() => null);
      if (!blob) continue;
      if (await backupPhoto(day, blob)) n++;
      else if (backupStatus.missing) break;
    }
  } finally {
    backupStatus.busy = false;
  }
  return n;
}

// Fehlt ein Foto auf diesem Gerät? → aus der Sicherung holen
const restoring = new Map();
export function restorePhoto(day) {
  if (!restoring.has(day)) {
    restoring.set(
      day,
      (async () => {
        const state = loadState();
        const name = owner(state);
        if (!name || !state.photoSafe?.[day] || !state.photoKey) return null;
        const text = await storageGet(BUCKET, `${name}/${day}`);
        if (!text) return null;
        const d = await open(text, await keyOf(state));
        if (!d?.img) return null;
        const blob = new Blob([fromB64(d.img)], { type: 'image/jpeg' });
        await savePhoto(day, blob);
        return blob;
      })()
        .catch(() => null)
        .finally(() => setTimeout(() => restoring.delete(day), 60e3)),
    );
  }
  return restoring.get(day);
}
setPhotoRestore(restorePhoto);

export async function deleteBackup(day) {
  const state = loadState();
  const name = owner(state);
  if (state.photoSafe?.[day]) {
    delete state.photoSafe[day];
    saveState(state);
  }
  if (name) await storageDelete(BUCKET, `${name}/${day}`);
}

// Für die Einstellungen
export function backupInfo(state) {
  const all = (state.photoDays || []).length;
  const safe = (state.photoDays || []).filter((d) => state.photoSafe?.[d]).length;
  return { all, safe, linked: Boolean(owner(state)) || import.meta.env.DEV, missing: backupStatus.missing, error: backupStatus.error };
}
