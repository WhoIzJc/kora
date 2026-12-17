// Gemeinsame Bausteine für Zeitkapsel 2030 und Rot-Jagd: Fenster (Sheet) + Bilder verkleinern.
const toB64 = (buf) => {
  let s = '';
  const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};

// Datei → kleines JPEG als Base64 (≈ 80–120 KB)
export async function imgFromFile(file, side = 900) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, side / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  const out = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('jpeg'))), 'image/jpeg', 0.75));
  return toB64(await out.arrayBuffer());
}
export const imgSrc = (b64) => (/^[A-Za-z0-9+/=]+$/.test(String(b64 || '')) ? `data:image/jpeg;base64,${b64}` : '');

// Fenster von unten (gleicher Look wie „Was ist neu?“)
let el = null;
export function openVaultSheet(html, { onClick, onChange } = {}) {
  closeVaultSheet();
  el = document.createElement('div');
  el.className = 'wn vault';
  el.innerHTML = `<div class="wn-sheet vault-sheet" role="dialog" aria-modal="true">${html}</div>`;
  el.addEventListener('click', (e) => {
    if (e.target === el) return closeVaultSheet();
    const b = e.target.closest('[data-v]');
    if (b?.dataset.v === 'close') return closeVaultSheet();
    if (b) onClick?.(b.dataset.v, b, e);
  });
  el.addEventListener('change', (e) => onChange?.(e.target, e));
  document.body.appendChild(el);
  document.body.classList.add('wn-open');
  requestAnimationFrame(() => el?.classList.add('is-in'));
  return el;
}
export function updateVaultSheet(html) {
  const sh = el?.querySelector('.vault-sheet');
  if (!sh) return;
  const keep = el.querySelector('textarea')?.value;
  const top = sh.scrollTop;
  sh.innerHTML = html;
  const ta = el.querySelector('textarea');
  if (ta && keep != null && ta.dataset.keep === '1') ta.value = keep;
  sh.scrollTop = top;
}
export function closeVaultSheet() {
  el?.remove();
  el = null;
  document.body.classList.remove('wn-open');
}
export const vaultSheetOpen = () => Boolean(el);
