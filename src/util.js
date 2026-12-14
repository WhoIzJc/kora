// Text sicher in HTML einsetzen (für alles, was du selbst eintippst)
export function esc(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

export function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ---------- Begleiter auf der Tab-Leiste (Garfungle, Mini-Jesse) ----------
// Ist gerade eine Meldung über der Leiste zu sehen? → so viele px höher setzen, dass sie obendrauf sitzen
export function toastLift(barHeight) {
  const t = document.querySelector('.toast.is-visible');
  if (!t || document.body.classList.contains('dlg-open')) return 0;
  return Math.max(0, Math.round(parseFloat(getComputedStyle(t).bottom) + t.offsetHeight - barHeight));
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
