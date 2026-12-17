// 🚭 Detox Tag für Tag – Vape-Detox (Maggie & Charly) und „Rauchfrei durch 2027“ (Maggie)
//
// state.detox[id] = {
//   days: { 'JJJJ-MM-TT': 'f' (frei) | 's' (Ausrutscher) },
//   paid: { 'ms:7': Tag, 'st:30': Tag, 'm:2027-01': Tag, … }  – einmal bezahlt bleibt bezahlt
//   why:  { 'JJJJ-MM-TT': 'stress' | 'party' | … }             – Auslöser bei Ausrutschern
//   perDay: Zigaretten am Tag vorher (nur Rauchfrei, fürs Gespart-Rechnen)
// }
//
// Vape (schwer): Etappen zählen nur AM STÜCK. Ausrutscher oder vergessener Tag = Serie startet neu.
//   Leiter bis 180 Tage. Nachtragen höchstens 2 Tage zurück.
// Rauchfrei 2027 (dranbleiben): Etappen zählen ALLE rauchfreien Tage im Jahr – ein Ausrutscher
//   nimmt dir nichts weg. Dazu Serien-Boni, Monats-Boni (≥ 80 % rauchfrei), Comeback-Bonus nach
//   einem Ausrutscher („nie zweimal hintereinander“), Silvester-Finale. Nachtragen 3 Tage zurück.
//
// Punkte per Formel statt Tabelle: Wert(d) = total · (d / max)^0,6 – vorne zählt jeder Tag viel,
// hinten raus wird's zäh. Summe der Leiter = total.
import { dayKey } from './store.js';
import { esc } from './util.js';

const fmt = (n) => Math.round(n).toLocaleString('de-DE');
const round5 = (n) => Math.max(5, Math.round(n / 5) * 5);
export const today = () => globalThis.__koraToday || dayKey();
export const addDays = (d, n) => {
  const x = new Date(`${d}T12:00`);
  x.setDate(x.getDate() + n);
  return dayKey(x);
};
export const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5);
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const shortDay = (d) => ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(`${d}T12:00`).getDay()];

export function ladderPoints(ladder, total, i, k = 0.6) {
  const max = ladder.at(-1);
  const v = (d) => total * (d / max) ** k;
  return round5(v(ladder[i]) - v(i ? ladder[i - 1] : 0));
}

// Körper-Meilensteine (vorsichtig formuliert, grob nach WHO / rauchfrei-info.de)
const SMOKE_BODY = [
  [1, '🫀', 'Kohlenmonoxid ist raus aus dem Blut – dein Körper kriegt wieder richtig Sauerstoff'],
  [2, '👃', 'Riechen und Schmecken werden besser'],
  [3, '🌊', 'Das Nikotin ist raus. Ab jetzt wird der Entzug jeden Tag leichter'],
  [14, '🏃‍♀️', 'Kreislauf und Lunge arbeiten besser – Treppen fühlen sich leichter an'],
  [30, '🌬️', 'Weniger Husten, weniger Kurzatmigkeit'],
  [90, '✨', 'Haut und Lunge erholen sich sichtbar, die Gewohnheit ist im Kopf umgebaut'],
  [365, '❤️', 'Das Herzinfarkt-Risiko ist nur noch etwa halb so hoch wie bei Raucherinnen'],
];
const VAPE_BODY = [
  [1, '🫀', 'Puls und Blutdruck pendeln sich ein'],
  [3, '🌊', 'Das Nikotin ist raus. Die ersten drei Tage sind die härtesten – geschafft'],
  [14, '🧠', 'Cravings kommen seltener und gehen schneller wieder'],
  [30, '🌬️', 'Atmen fühlt sich freier an, Sport geht leichter'],
  [90, '✨', 'Die Gewohnheit ist im Kopf umgebaut – Vape ist kein Automatismus mehr'],
  [180, '🏆', 'Ein halbes Jahr. Du bist jetzt offiziell jemand, der nicht vaped'],
];

export const DETOX = {
  vape: {
    id: 'vape',
    who: ['maggie', 'charly'],
    cat: 'leben',
    icon: '🚭',
    title: 'Vape-Detox',
    thing: 'Vape',
    adj: 'vape-frei',
    task: 'vape-frei',
    slipTask: 'vape-ehrlich',
    mode: 'streak',
    back: 2,
    dayPts: 15,
    ladder: [1, 3, 7, 14, 21, 30, 45, 60, 90, 120, 180],
    total: 1800,
    text: 'Weg von der Vape – und zwar richtig. Jede Etappe zählt nur am Stück.',
    note: 'Ausrutscher oder Tag vergessen? Dann startet die Serie neu – geschaffte Etappen bleiben dir. Die ersten drei Tage sind die härtesten. Hilfe gibt’s bei rauchfrei-info.de 💛',
    body: VAPE_BODY,
  },
  smoke: {
    id: 'smoke',
    who: ['maggie'],
    cat: 'leben',
    icon: '🚬',
    title: 'Rauchfrei durch 2027',
    thing: 'Zigarette',
    adj: 'rauchfrei',
    task: 'rauchfrei',
    slipTask: 'rauch-ehrlich',
    mode: 'total',
    from: '2027-01-01',
    to: '2027-12-31',
    back: 3,
    dayPts: 15,
    ladder: [1, 7, 14, 30, 60, 100, 150, 200, 250, 300],
    total: 2400,
    streaks: [[7, 40], [30, 100], [100, 250]],
    monthPts: 50,
    comeback: 20,
    final: 300,
    perfect: 500,
    text: 'Ein ganzes Jahr ohne Kippe. Gezählt wird jeder rauchfreie Tag – ein Ausrutscher nimmt dir nichts weg.',
    note: 'Regel Nummer eins: nie zwei Tage hintereinander. Ein Ausrutscher ist ein Tag, kein Urteil. Hilfe: rauchfrei-info.de · 0800 8 31 31 31 (kostenlos) 💛',
    body: SMOKE_BODY,
  },
};

export const detoxIds = (state) => Object.values(DETOX).filter((c) => c.who.includes(String(state.name || '').trim().toLowerCase())).map((c) => c.id);

function dx(state, id) {
  state.detox = state.detox || {};
  if (!state.detox[id]) {
    const d = { days: {}, paid: {}, why: {} };
    // Übernahme vom alten Vape-Detox (Etappen zum Abhaken + 'vape-frei'-Aufgabe)
    if (id === 'vape') {
      for (const e of state.entries || []) if (e.task === 'vape-frei') d.days[e.day] = 'f';
      const old = Math.min(6, state.mainDone?.vape || 0);
      const upTo = [0, 0, 1, 3, 7, 14, 30][old];
      DETOX.vape.ladder.forEach((n) => n <= upTo && (d.paid[`ms:${n}`] = 'pre'));
    }
    state.detox[id] = d;
  }
  const d = state.detox[id];
  d.days = d.days || {};
  d.paid = d.paid || {};
  d.why = d.why || {};
  return d;
}

const inRange = (c, day) => (!c.from || day >= c.from) && (!c.to || day <= c.to);

export function stats(state, id) {
  const c = DETOX[id];
  const d = dx(state, id);
  const t = today();
  // Serie: von heute rückwärts (heute noch nicht eingetragen → ab gestern)
  let k = d.days[t] ? t : addDays(t, -1);
  let streak = 0;
  while (d.days[k] === 'f' && inRange(c, k)) {
    streak++;
    k = addDays(k, -1);
  }
  const keys = Object.keys(d.days).filter((x) => inRange(c, x));
  const free = keys.filter((x) => d.days[x] === 'f').length;
  const slips = keys.filter((x) => d.days[x] === 's').length;
  keys.sort();
  const last = keys.at(-1) || null;
  // Rekord: längste Serie am Stück in der Geschichte
  let best = streak;
  let run = 0;
  let prev = null;
  for (const x of keys) {
    if (d.days[x] !== 'f') {
      prev = null;
      continue;
    }
    run = prev && addDays(prev, 1) === x ? run + 1 : 1;
    prev = x;
    best = Math.max(best, run);
  }
  return { d, c, t, streak, best, free, slips, last, gap: last ? daysBetween(last, t) : null };
}

// Tage, die man gerade eintragen darf (heute + bis zu c.back zurück, nur leere, nur im Zeitraum)
function openDays(c, d) {
  const t = today();
  const out = [];
  for (let i = 0; i <= c.back; i++) {
    const k = addDays(t, -i);
    if (inRange(c, k) && !d.days[k]) out.push(k);
  }
  return out;
}

const sel = {}; // ausgewählter Tag pro Detox (Standard: frühester offener Tag ist NICHT automatisch – heute)

// ---------------------------------------------------------------- Ansicht

function gridHtml(d, start, end, t) {
  const off = (new Date(`${start}T12:00`).getDay() + 6) % 7; // Montag oben
  let cells = '<i class="dx-c is-pad"></i>'.repeat(off);
  for (let k = start; k <= end; k = addDays(k, 1)) {
    const v = d.days[k];
    const cls = v === 'f' ? 'is-free' : v === 's' ? 'is-slip' : k > t ? 'is-future' : k === t ? 'is-today' : 'is-miss';
    cells += `<i class="dx-c ${cls}" title="${k}"></i>`;
  }
  return `<div class="dx-grid" style="--cols:${Math.ceil((off + daysBetween(start, end) + 1) / 7)}">${cells}</div>`;
}

function nextStep(c, d, have) {
  const i = c.ladder.findIndex((n) => !d.paid[`ms:${n}`]);
  if (i < 0) return null;
  return { n: c.ladder[i], i, pts: ladderPoints(c.ladder, c.total, i), have };
}

function bodyHtml(c, streak) {
  const got = c.body.filter(([n]) => streak >= n).at(-1);
  const next = c.body.find(([n]) => streak < n);
  return `
    <div class="dx-body">
      ${got ? `<p><span>${got[1]}</span> ${esc(got[2])}</p>` : ''}
      ${next ? `<p class="is-next"><span>${next[1]}</span> In ${next[0] - streak} ${next[0] - streak === 1 ? 'Tag' : 'Tagen'} am Stück: ${esc(next[2])}</p>` : ''}
    </div>`;
}

function ladderHtml(c, d, have) {
  const rows = c.ladder
    .map((n, i) => {
      const paid = d.paid[`ms:${n}`];
      const unit = c.mode === 'streak' ? `${n} ${n === 1 ? 'Tag' : 'Tage'} am Stück` : `${n} ${n === 1 ? 'Tag' : 'Tage'} ${c.adj}`;
      return `<li class="${paid ? 'is-done' : have >= n ? 'is-next' : ''}"><span>${paid ? '✓' : '·'}</span>${unit}<em>+${fmt(ladderPoints(c.ladder, c.total, i))}</em></li>`;
    })
    .join('');
  const extra = (c.streaks || [])
    .map(([n, p]) => `<li class="${d.paid[`st:${n}`] ? 'is-done' : ''}"><span>${d.paid[`st:${n}`] ? '✓' : '·'}</span>🔥 ${n} Tage am Stück<em>+${p}</em></li>`)
    .join('');
  const month = c.monthPts ? `<li><span>📅</span>Jeder Monat mit ≥ 80 % ${c.adj}<em>+${c.monthPts}</em></li>` : '';
  const comeback = c.comeback ? `<li><span>💪</span>Rauchfrei direkt nach einem Ausrutscher<em>+${c.comeback}</em></li>` : '';
  const fin = c.final ? `<li class="${d.paid.final ? 'is-done' : ''}"><span>🎆</span>Silvester 2027 rauchfrei (ab 300 Tagen)<em>+${c.final}</em></li><li class="${d.paid.perfect ? 'is-done' : ''}"><span>👑</span>Alle 365 Tage<em>+${c.perfect}</em></li>` : '';
  return `<details class="dx-ladder"><summary>Alle Etappen & Boni</summary><ul>${rows}${extra}${month}${comeback}${fin}</ul></details>`;
}

// Hinweise, damit man den Faden nicht verliert
function helpHtml(s) {
  const { c, d, t, gap, streak } = s;
  const y = addDays(t, -1);
  const out = [];
  if (d.days[y] === 's' && !d.days[t]) {
    out.push(`💪 Gestern war ein Ausrutscher. Heute ist der wichtigste Tag: <strong>nie zweimal hintereinander.</strong>${c.comeback ? ` Comeback-Bonus +${c.comeback} wartet.` : ''}`);
  } else if (gap != null && gap > c.back) {
    out.push(`👋 Lange nichts eingetragen – egal, was war. Die Lücke lassen wir einfach offen. Fang heute wieder an, nur dieser eine Tag zählt.`);
  }
  const week = Array.from({ length: 7 }, (_, i) => addDays(t, -i)).filter((k) => d.days[k] === 's').length;
  if (week >= 3) out.push(`🫂 Harte Woche (${week} Ausrutscher). Nicht aufgeben – schau dir deinen Plan B nochmal an oder frag Kora nach dem Craving-SOS.`);
  const top = topWhy(d);
  if (top && s.slips >= 2) out.push(`🔎 Häufigster Auslöser bei dir: <strong>${WHY[top].label}</strong> – ${WHY[top].tip}`);
  if (!out.length && streak >= 1) return '';
  return out.map((x) => `<p class="dx-help">${x}</p>`).join('');
}

function todayHtml(s) {
  const { c, d, t } = s;
  const open = openDays(c, d);
  if (!open.length) {
    return `<p class="dx-logged">${d.days[t] === 'f' ? `✅ Heute ${c.adj} eingetragen – stark.` : '📝 Heute ehrlich eingetragen. Morgen zählt wieder.'}</p>`;
  }
  const pick = open.includes(sel[c.id]) ? sel[c.id] : open[0];
  const label = (k) => (k === t ? 'Heute' : k === addDays(t, -1) ? 'Gestern' : `${shortDay(k)}, ${k.slice(8)}.${k.slice(5, 7)}.`);
  const chips =
    open.length > 1
      ? `<div class="dx-days">${open
          .map((k) => `<button class="dx-day ${k === pick ? 'is-on' : ''}" data-action="dx-day" data-dx="${c.id}" data-day="${k}">${label(k)}</button>`)
          .join('')}</div>`
      : '';
  return `
    ${chips}
    <div class="dx-btns">
      <button class="dx-free" data-action="dx-free" data-dx="${c.id}" data-day="${pick}">✅ ${label(pick)} ${c.adj}</button>
      <button class="dx-slip" data-action="dx-slip" data-dx="${c.id}" data-day="${pick}">😮‍💨 Ausrutscher</button>
    </div>`;
}

function prepHtml(state, c, d) {
  const left = daysBetween(today(), c.from);
  const prep = ['rauch-warum', 'rauch-momente', 'rauch-planb', 'rauch-buddy', 'rauch-silvester'];
  const done = prep.filter((q) => state.questDone?.[q]).length;
  const per = d.perDay;
  return `
    <div class="dx-count"><strong>${left}</strong><span>${left === 1 ? 'Tag' : 'Tage'} bis zum Start · 1. Januar 2027</span></div>
    <p class="dx-sub">Vorbereitung ist die halbe Miete: <strong>${done}/${prep.length}</strong> Vorbereitungs-Quests erledigt (stehen unten bei „Für dich“).</p>
    <p class="dx-sub">Wie viele rauchst du gerade am Tag? Dann rechnet Kora mit, was du sparst:</p>
    <div class="dx-days">${[5, 10, 15, 20]
      .map((n) => `<button class="dx-day ${per === n ? 'is-on' : ''}" data-action="dx-perday" data-dx="${c.id}" data-n="${n}">${n === 20 ? '20+' : `~${n}`}</button>`)
      .join('')}</div>`;
}

function card(state, id) {
  const s = stats(state, id);
  const { c, d, t, streak, best, free } = s;
  const head = `
      <span class="main-badge">★ Main Quest</span>
      <div class="main-head">
        <span class="main-icon" aria-hidden="true">${c.icon}</span>
        <div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>
      </div>`;
  if (c.from && t < c.from) {
    return `<section class="main-quest dx" style="--color:#7c9a6d">${head}${prepHtml(state, c, d)}<p class="main-note">${esc(c.note)}</p></section>`;
  }
  const have = c.mode === 'streak' ? streak : free;
  const nx = nextStep(c, d, have);
  const prevN = nx && nx.i ? c.ladder[nx.i - 1] : 0;
  const pct = nx ? Math.max(0, Math.min(1, (have - prevN) / (nx.n - prevN))) : 1;
  const ended = c.to && t > c.to;
  const per = d.perDay;
  const saved = per && c.id === 'smoke' ? `<span><b>${fmt(free * per)}</b> Kippen nicht geraucht · <b>${fmt(free * per * 0.45)} €</b> gespart</span>` : '';
  const year = c.from
    ? gridHtml(d, c.from, c.to, t)
    : gridHtml(d, addDays(t, -7 * 11 - ((new Date(`${t}T12:00`).getDay() + 6) % 7)), addDays(t, 6 - ((new Date(`${t}T12:00`).getDay() + 6) % 7)), t);
  let monthLine = '';
  if (c.from && !ended) {
    const m = t.slice(0, 7);
    const mDays = Object.keys(d.days).filter((k) => k.startsWith(m));
    monthLine = `<span>${MONTHS[Number(m.slice(5)) - 1]}: <b>${mDays.filter((k) => d.days[k] === 'f').length}/${Number(t.slice(8))}</b> ${c.adj}</span>`;
  }
  return `
    <section class="main-quest dx ${!nx ? 'is-finished' : ''}" style="--color:#7c9a6d">
      ${head}
      <div class="dx-stats">
        <div><b>${streak}</b><span>am Stück</span></div>
        ${c.mode === 'total' ? `<div><b>${free}</b><span>${c.adj} 2027</span></div>` : ''}
        <div><b>${best}</b><span>Rekord</span></div>
      </div>
      ${ended ? '' : todayHtml(s)}
      ${helpHtml(s)}
      ${
        nx
          ? `<div class="main-bar"><i style="width:${pct * 100}%"></i></div>
             <span class="main-sum">Nächste Etappe: ${nx.n} ${nx.n === 1 ? 'Tag' : 'Tage'} ${c.mode === 'streak' ? 'am Stück' : c.adj} · noch ${Math.max(0, nx.n - have)} · +${fmt(nx.pts)} P</span>`
          : '<p class="main-win">🏆 Alle Etappen geschafft. Legendär.</p>'
      }
      <div class="dx-meta">${monthLine}${saved}</div>
      ${year}
      ${bodyHtml(c, streak)}
      ${ladderHtml(c, d, have)}
      <p class="main-note">${esc(c.note)}</p>
    </section>`;
}

export function detoxCards(state) {
  // Rauchfrei zuerst (ist das große Ding für 2027)
  return detoxIds(state)
    .sort((a, b) => (a === 'smoke' ? -1 : b === 'smoke' ? 1 : 0))
    .map((id) => card(state, id))
    .join('');
}

// ---------------------------------------------------------------- Auslöser & Dialoge

export const WHY = {
  stress: { label: 'Stress 😤', tip: 'Stress geht auch weg mit 2 Minuten Atmen, kurz raus oder kaltem Wasser übers Handgelenk. Bau dir einen Stress-Ersatz.' },
  party: { label: 'Party / Alkohol 🍻', tip: 'Mit Alkohol ist die Bremse lockerer. Plan vorher: Wer weiß Bescheid? Was hast du stattdessen in der Hand?' },
  boredom: { label: 'Langeweile 🥱', tip: 'Langeweile ist der Klassiker. Halt was für die Hände bereit: Kaugummi, Strohhalm, Handy-Spiel, Kora 😏' },
  habit: { label: 'Kaffee / Gewohnheit ☕', tip: 'Gewohnheiten hängen an Orten und Momenten. Ändere den Moment: anderer Platz, Kaffee mal mit Strohhalm, sofort danach Zähne putzen.' },
  others: { label: 'Andere haben geraucht 👥', tip: 'Sag’s deinen Leuten laut: „Ich hör grad auf.“ Wer’s weiß, bietet dir seltener eine an.' },
  mood: { label: 'Mies drauf 🌧️', tip: 'An miesen Tagen brauchst du was Gutes – nur halt was anderes. Dein Lieblingssnack, Musik, jemanden anschreiben.' },
  other: { label: 'Keine Ahnung 🤷‍♀️', tip: 'Auch okay. Beim nächsten Mal kurz drauf achten, was direkt davor war – das ist dein Auslöser.' },
};
function topWhy(d) {
  const n = {};
  for (const r of Object.values(d.why || {})) n[r] = (n[r] || 0) + 1;
  return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}

const SOS = [
  'Ein Craving dauert meistens nur 3–5 Minuten. Du musst nur diese paar Minuten schaffen – nicht den ganzen Tag 🌊',
  'Großes Glas kaltes Wasser, langsam trinken. Klingt dumm, hilft echt 💧',
  'Steh auf und geh woanders hin. Anderer Raum, andere Gedanken 🚶‍♀️',
  'Hände beschäftigen: Kaugummi, Stift, Haare flechten, Nägel machen 💅',
  'Schreib jemandem aus der Gruppe: „Craving. Lenk mich ab.“ Dafür sind Freunde da 📱',
  'Lies dir dein Warum nochmal durch. Du hattest einen guten Grund 📝',
  'Zähl rückwärts von 100 in Siebenerschritten. Bis du bei 2 bist, ist es weg 🧠',
  'Stell dir vor, wie stolz du heute Abend bist, wenn du den Haken setzt ✅',
];
let sosLast = -1;

export const DETOX_DIALOGS = {
  dxSlip: {
    mood: 'love',
    text: (st) => {
      const c = DETOX[st.dxLast?.id] || DETOX.vape;
      return c.mode === 'total'
        ? 'Okay. Danke, dass du ehrlich bist 💛 Ein Ausrutscher ist ein Tag, kein Urteil – deine rauchfreien Tage nimmt dir keiner weg. Was war los?'
        : `Okay. Danke, dass du ehrlich bist 💛 Die Serie startet neu, deine Etappen bleiben dir. Was war los?`;
    },
    options: Object.entries(WHY).map(([k, w]) => ({
      label: w.label,
      set: (st) => {
        const l = st.dxLast;
        if (l && st.detox?.[l.id]) st.detox[l.id].why = { ...(st.detox[l.id].why || {}), [l.day]: k };
      },
      next: 'dxSlipTip',
    })),
  },
  dxSlipTip: {
    mood: 'calm',
    text: (st) => {
      const l = st.dxLast;
      const r = l && st.detox?.[l.id]?.why?.[l.day];
      return `${WHY[r]?.tip || WHY.other.tip} Und jetzt: nie zweimal hintereinander. Morgen setzt du wieder den Haken 💪`;
    },
    options: [
      { label: '💪 Morgen wieder', close: true },
      { label: '🧘 Kurz durchatmen', action: 'breathe' },
    ],
  },
  cravingSos: {
    mood: 'calm',
    text: () => {
      let i;
      do i = Math.floor(Math.random() * SOS.length);
      while (i === sosLast && SOS.length > 1);
      sosLast = i;
      return SOS[i];
    },
    options: [
      { label: '🌊 Noch ein Tipp', next: 'cravingSos' },
      { label: '🧘 Zusammen durchatmen', action: 'breathe' },
      { label: 'Geschafft 💪', close: true },
    ],
  },
};

// ---------------------------------------------------------------- Aktionen
// Gibt { awards: [...], toast?, confetti?, dialog? } zurück oder null (nicht zuständig)
export function detoxAction(btn, state) {
  const a = btn.dataset.action;
  const id = btn.dataset.dx;
  const c = DETOX[id];
  if (!c || !detoxIds(state).includes(id)) return null;
  const d = dx(state, id);
  const out = { awards: [] };

  if (a === 'dx-day') {
    sel[id] = btn.dataset.day;
    return out;
  }
  if (a === 'dx-perday') {
    d.perDay = Number(btn.dataset.n) || null;
    return out;
  }
  const day = btn.dataset.day;
  if (!openDays(c, d).includes(day)) return out;
  const when = day === today() ? '' : ` (${day.slice(8)}.${day.slice(5, 7)}.)`;

  if (a === 'dx-slip') {
    if (!confirm(`Ausrutscher${when} eintragen? Ehrlich sein zählt – du kriegst trotzdem ein paar Punkte.`)) return null;
    d.days[day] = 's';
    state.dxLast = { id, day };
    out.awards.push({ task: c.slipTask, cat: c.cat, variant: 0, label: `${c.icon} Ehrlich eingetragen${when}`, points: 5, undo: ['detox', id, 'days', day] });
    out.dialog = 'dxSlip';
    return out;
  }
  if (a !== 'dx-free') return null;

  d.days[day] = 'f';
  const s = stats(state, id);
  const key = (k) => ['detox', id, 'paid', k];
  const pay = (k, label, points) => {
    if (d.paid[k]) return;
    d.paid[k] = today();
    out.awards.push({ task: `dx:${id}:${k}`, cat: c.cat, variant: 0, label, points, undo: key(k) });
  };
  // Comeback: Tag davor war ein Ausrutscher
  if (c.comeback && d.days[addDays(day, -1)] === 's') {
    out.awards.push({ task: `dx:${id}:comeback`, cat: c.cat, variant: 0, label: `💪 Comeback – nie zweimal hintereinander`, points: c.comeback });
  }
  const have = c.mode === 'streak' ? s.streak : s.free;
  c.ladder.forEach((n, i) => {
    if (have >= n) pay(`ms:${n}`, `${c.icon} ${c.title}: ${n} ${n === 1 ? 'Tag' : 'Tage'}${c.mode === 'streak' ? ' am Stück' : ` ${c.adj}`}!`, ladderPoints(c.ladder, c.total, i));
  });
  (c.streaks || []).forEach(([n, p]) => s.streak >= n && pay(`st:${n}`, `🔥 ${n} Tage am Stück ${c.adj}!`, p));
  // Monats-Bonus: abgeschlossene Monate mit ≥ 80 % freien Tagen
  if (c.monthPts) {
    for (let m = c.from.slice(0, 7); m < today().slice(0, 7); m = addDays(`${m}-28`, 7).slice(0, 7)) {
      const len = new Date(Number(m.slice(0, 4)), Number(m.slice(5)), 0).getDate();
      const f = Object.keys(d.days).filter((k) => k.startsWith(m) && d.days[k] === 'f').length;
      if (f >= Math.ceil(len * 0.8)) pay(`m:${m}`, `📅 ${MONTHS[Number(m.slice(5)) - 1]}: ${f}/${len} Tage ${c.adj}!`, c.monthPts);
    }
  }
  if (c.final && day === c.to && s.free >= 300) {
    pay('final', '🎆 Rauchfrei durch 2027 – Silvester geschafft!', c.final);
    if (s.free >= 365) pay('perfect', '👑 365 von 365 – das perfekte Jahr!', c.perfect);
    out.confetti = true;
  }
  if (out.awards.some((e) => /:ms:|:st:/.test(e.task))) out.confetti = true;
  // Der Tages-Haken zuletzt (bekommt die Toast-Nachricht + Rückgängig)
  out.awards.push({ task: c.task, cat: c.cat, variant: 0, label: `${c.icon} ${c.adj[0].toUpperCase()}${c.adj.slice(1)}${when}`, points: c.dayPts, undo: ['detox', id, 'days', day] });
  return out;
}

// Für Kora-Sprüche
export function detoxInfo(state, id) {
  if (!detoxIds(state).includes(id)) return null;
  const s = stats(state, id);
  return { streak: s.streak, free: s.free, slips: s.slips, gap: s.gap, started: !s.c.from || s.t >= s.c.from, daysToStart: s.c.from ? daysBetween(s.t, s.c.from) : 0, loggedToday: !!s.d.days[s.t], slipYesterday: s.d.days[addDays(s.t, -1)] === 's' };
}
