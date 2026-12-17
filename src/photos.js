// Foto des Tages – gespeichert in IndexedDB (localStorage wäre für Bilder zu klein).
// Bilder werden vorher verkleinert (max. 1280 px, JPEG), damit das Handy nicht volläuft.
const DB_NAME = 'kora-fotos';
const STORE = 'fotos';
const MAX_SIDE = 1280;

let dbPromise;
function db() {
  dbPromise ||= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function run(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const savePhoto = (day, blob) => run('readwrite', (s) => s.put(blob, day));
export const loadPhoto = (day) => run('readonly', (s) => s.get(day));
export const deletePhoto = (day) => run('readwrite', (s) => s.delete(day));

// Bild verkleinern → JPEG-Blob
export async function shrinkImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Bild konnte nicht gelesen werden'))), 'image/jpeg', 0.8)
  );
}

// Fehlt ein Bild hier, kann die Cloud-Sicherung es zurückholen (backup.js trägt sich hier ein)
let restore = null;
export const setPhotoRestore = (fn) => (restore = fn);

// Bilder nach dem Zeichnen einsetzen: <img data-photo-day="JJJJ-MM-TT">
const urls = new Map();
export async function hydratePhotos(root) {
  for (const img of root.querySelectorAll('img[data-photo-day]')) {
    const day = img.dataset.photoDay;
    if (!urls.has(day)) {
      const blob = (await loadPhoto(day).catch(() => null)) || (await restore?.(day).catch(() => null));
      if (!blob) continue;
      urls.set(day, URL.createObjectURL(blob));
    }
    img.src = urls.get(day);
    img.classList.add('is-loaded');
  }
}

export function forgetPhotoUrl(day) {
  const u = urls.get(day);
  if (u) URL.revokeObjectURL(u);
  urls.delete(day);
}
