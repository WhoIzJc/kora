// Text sicher in HTML einsetzen (für alles, was du selbst eintippst)
export function esc(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

// Stabile Zahl aus einem Text (z. B. „heute“ + Name → immer derselbe Glückskeks)
export function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// 🛠️ Wer Debug-Menü & Simulationen sehen darf (Admin-Seite bleibt nur bei Jesse)
export const DEV_NAMES = ['jesse', 'laurin'];
export const isDevName = (name) => DEV_NAMES.includes(String(name || '').trim().toLowerCase());

export function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ---------- Begleiter auf der Tab-Leiste (Garfungle, Mini-Jesse) ----------
// Ist gerade eine Meldung über der Leiste zu sehen? → so viele px höher setzen, dass sie obendrauf sitzen
export function toastLift(bar) {
  const t = document.querySelector('.toast.is-visible');
  if (!t || !bar || document.body.classList.contains('dlg-open')) return 0;
  const barTop = (parseFloat(getComputedStyle(bar).bottom) || 0) + bar.offsetHeight;
  return Math.max(0, Math.round(parseFloat(getComputedStyle(t).bottom) + t.offsetHeight - barTop));
}
const toastFns = new Set();
let toastObs = null;
export function onToastChange(fn) {
  toastFns.add(fn);
  const t = document.getElementById('toast');
  if (!t || toastObs) return;
  toastObs = new MutationObserver(() => toastFns.forEach((f) => f()));
  toastObs.observe(t, { attributes: true, attributeFilter: ['class'], childList: true });
}
