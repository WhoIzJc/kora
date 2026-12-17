// 🔀 Zwei Spielstände zusammenführen (Handy + PC haben beide was gemacht).
//
// Drei-Wege-Abgleich: base = Stand beim letzten Abgleich, a = dieses Gerät, b = anderes Gerät.
//   • Nur eine Seite hat etwas geändert → diese Änderung gewinnt.
//   • Zahlen, die beide geändert haben, werden addiert (Punkte, Tokens, Zähler):
//       base 100 → Handy 130, PC 120  ⇒  150
//   • Listen: neue Einträge von beiden Seiten bleiben, Gelöschtes bleibt gelöscht.
//   • Objekte werden Feld für Feld abgeglichen.
//   • Sonst (Text, an/aus …) gewinnt die Seite in `prefer`.
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const same = (x, y) => x === y || JSON.stringify(x) === JSON.stringify(y);

// Felder, bei denen Addieren keinen Sinn ergibt
const MAX_KEYS = new Set(['mainDone', 'offerCount', 'dailyGoal', 'level', 'best', 'record', 'max', 'goal', 'perDay']);
const looksLikeTime = (n) => n > 1e11; // Zeitstempel in ms

function itemKey(it) {
  if (isObj(it)) {
    if (it.id != null) return `id:${it.id}`;
    if (it.t != null) return `t:${it.t}:${it.task ?? ''}`;
  }
  return `j:${JSON.stringify(it)}`;
}

function mergeArrays(base, a, b, prefer) {
  const bm = new Map((Array.isArray(base) ? base : []).map((x) => [itemKey(x), x]));
  const am = new Map(a.map((x) => [itemKey(x), x]));
  const bbm = new Map(b.map((x) => [itemKey(x), x]));
  const out = [];
  const seen = new Set();
  const push = (k) => {
    if (seen.has(k)) return;
    seen.add(k);
    const inA = am.has(k);
    const inB = bbm.has(k);
    const inBase = bm.has(k);
    // auf einer Seite gelöscht (und auf der anderen unverändert) → weg
    if (inBase && (!inA || !inB)) {
      const kept = inA ? am.get(k) : bbm.get(k);
      if (same(kept, bm.get(k))) return;
    }
    if (inA && inB) out.push(merge(bm.get(k), am.get(k), bbm.get(k), prefer));
    else out.push(inA ? am.get(k) : bbm.get(k));
  };
  for (const k of am.keys()) push(k);
  for (const k of bbm.keys()) push(k);
  return out;
}

export function merge(base, a, b, prefer = 'a', key = '') {
  if (same(a, b)) return a;
  if (base !== undefined && same(a, base)) return b;
  if (base !== undefined && same(b, base)) return a;
  if (typeof a === 'number' && typeof b === 'number') {
    if (MAX_KEYS.has(key) || looksLikeTime(a) || looksLikeTime(b)) return looksLikeTime(a) ? (prefer === 'a' ? a : b) : Math.max(a, b);
    if (typeof base === 'number') return base + (a - base) + (b - base);
    return Math.max(a, b);
  }
  if (Array.isArray(a) && Array.isArray(b)) return mergeArrays(base, a, b, prefer);
  if (isObj(a) && isObj(b)) {
    const bo = isObj(base) ? base : undefined;
    const out = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const inA = k in a;
      const inB = k in b;
      const bv = bo ? bo[k] : undefined;
      if (inA && inB) {
        out[k] = merge(bv, a[k], b[k], prefer, MAX_KEYS.has(key) ? key : k);
      } else {
        const v = inA ? a[k] : b[k];
        // auf der anderen Seite gelöscht, hier unverändert → weg
        if (bo && k in bo && same(v, bv)) continue;
        out[k] = v;
      }
    }
    return out;
  }
  return prefer === 'a' ? a : b;
}
