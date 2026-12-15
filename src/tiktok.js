// 📱 Main Quest „10k auf TikTok“
// – Jesse & Laurin: eigene Follower eintragen → Meilensteine, jeden Tag ein kleiner Impuls von Kora
//   (kein starrer Plan, sondern Stück für Stück), dazu ein Wettrennen: Wer zuerst 10k hat, gewinnt.
// – Hanna: Jesses Managerin – jeden Tag ein Auftrag, Provision für Jesses Meilensteine,
//   Bonus, wenn Jesse das Rennen gewinnt.
// Die Follower-Stände laufen verschlüsselt über die Gruppe (cloud.js → summary.tt / summary.ttm).
import { cache, refresh, hasPass } from './cloud.js';
import { dayKey } from './store.js';
import { esc } from './util.js';

const GOAL = 10000;
const FINAL_BONUS = 300; // obendrauf, wenn die 10k fallen
export const RACE_WIN = 500; // 🪙 für den Ersten bei 10k
export const RACE_SECOND = 100; // 🪙 Trostpreis
export const MANAGER_BONUS = 300; // 🪙 für Hanna, wenn Jesse gewinnt
const PROVISION = 0.5; // Hanna bekommt die Hälfte von Jesses Meilenstein-Punkten
const CHECK_POINTS = 10; // Follower eintragen (höchstens 1× pro Woche)

const fmt = (n) => Math.round(n).toLocaleString('de-DE');
const short = (m) => (m >= 1000 ? `${String(m / 1000).replace('.', ',')}k` : String(m));
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
const lower = (s) => String(s || '').trim().toLowerCase();
const num = (n, max = 1e7) => Math.max(0, Math.min(max, Math.floor(Number(n) || 0)));
const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5);
const round5 = (n) => Math.max(5, Math.round(n / 5) * 5);

// ---------------------------------------------------------------- Punkte (Formel statt Tabelle)
// Wert eines Follower-Stands: halb logarithmisch (am Anfang zählt jeder Schritt), halb linear
// (hinten raus wird's zäh). Summe 100 → 10k ≈ 1.000 P, egal wie fein die Leiter ist.
const V = (m) => (400 * Math.log(Math.max(m, 100) / 100)) / Math.log(100) + (600 * m) / GOAL;
export function msPoints(ladder, i) {
  return round5(V(ladder[i]) - V(i ? ladder[i - 1] : 100)) + (ladder[i] === GOAL ? FINAL_BONUS : 0);
}

// ---------------------------------------------------------------- Impulse
// Kein Pflichtprogramm: ein Impuls pro Tag, überspringen geht immer. minF = erst ab so vielen Followern.
const JESSE_IMP = [
  { id: 'top3', icon: '🔍', title: 'Deine Top 3', points: 20, text: 'Schau dir deine drei erfolgreichsten Videos an. Was haben die gemeinsam? Ein Satz reicht.' },
  { id: 'profil', icon: '🪪', title: 'Würdest du dir folgen?', points: 20, text: 'Öffne dein Profil, als wärst du ein Fremder: Bild, Name, Bio. Ändere eine Sache, die dich stört.' },
  { id: 'warum', icon: '💬', title: 'Warum du?', points: 20, text: 'Schreib in einem Satz auf, warum jemand dir folgen sollte. Muss nicht perfekt sein – nur ehrlich.' },
  { id: 'posten', icon: '🎬', title: 'Einfach eins raushauen', points: 35, text: 'Poste ein Video. Egal welches – Hauptsache, es ist draußen.' },
  { id: 'hook', icon: '⚡', title: 'Die ersten 2 Sekunden', points: 30, text: 'Nimm beim nächsten Video den Anfang dreimal unterschiedlich auf und nimm den stärksten.' },
  { id: 'kommentare', icon: '💬', title: 'Zurückreden', points: 20, text: 'Antworte auf fünf Kommentare – am besten mit einer Gegenfrage.' },
  { id: 'musik', icon: '🎸', title: 'Deine Geheimwaffe', points: 35, text: 'Mach ein Video, in dem deine Musik vorkommt. Gitarre, Klavier, egal wie kurz.' },
  { id: 'vorrat', icon: '📦', title: 'Vorrat drehen', points: 40, text: 'Nimm an einem Tag drei Videos auf. Dann hast du für die Woche was in der Hinterhand.' },
  { id: 'teil2', icon: '2️⃣', title: 'Teil 2', points: 35, text: 'Mach eine Fortsetzung zu deinem besten Video. Wer Teil 1 mochte, will mehr.' },
  { id: 'trend', icon: '📈', title: 'Trend, aber deiner', points: 30, text: 'Such dir einen aktuellen Trend oder Sound und mach ihn auf deine eigene Art.' },
  { id: 'zahlen', icon: '📊', title: 'Kurzer Blick in die Zahlen', points: 25, text: 'Schau in deine Statistik: Wann sind deine Zuschauer online? Poste das nächste Mal genau dann.' },
  { id: 'serie', icon: '📺', title: 'Ein Format', points: 40, text: 'Überleg dir ein Format, das du öfter machen kannst – und dreh die erste Folge.' },
  { id: 'zusammen', icon: '🤝', title: 'Zu zweit', points: 35, text: 'Mach ein Video mit jemand anderem. Hanna, Laurin, wer Lust hat.' },
  { id: 'antwort', icon: '🔁', title: 'Antwort-Video', points: 30, text: 'Antworte mit einem Video auf einen Kommentar – oder stitch ein Video, zu dem du was zu sagen hast.' },
  { id: 'live', icon: '🔴', title: 'Kurz live', points: 45, minF: 1000, text: 'Geh 10 Minuten live. Darf auch nur Gitarre und Quatschen sein.' },
  { id: 'rueckblick', icon: '🪞', title: 'Was machst du jetzt besser?', points: 25, text: 'Vergleich dein neuestes Video mit einem von vor einem Monat. Was ist besser geworden?' },
];
const LAURIN_IMP = [
  { id: 'top', icon: '🔍', title: 'Was lief gut?', points: 20, text: 'Schau, welches deiner Videos am besten lief. Warum wohl?' },
  { id: 'posten', icon: '🎬', title: 'Eins raus', points: 35, text: 'Poste ein Video. Fertig.' },
  { id: 'zeitraffer', icon: '✏️', title: 'Zeitraffer', points: 35, text: 'Film dich beim Skizzieren und mach einen Zeitraffer draus.' },
  { id: 'kommentare', icon: '💬', title: 'Kurz antworten', points: 20, text: 'Antworte auf ein paar Kommentare.' },
  { id: 'vorher', icon: '🎨', title: 'Vorher / Nachher', points: 35, text: 'Leere Seite, dann das fertige Bild. Simpel, funktioniert.' },
  { id: 'nochmal', icon: '2️⃣', title: 'Nochmal sowas', points: 30, text: 'Mach noch ein Video wie dein bestes.' },
  { id: 'wunsch', icon: '🖼️', title: 'Auf Wunsch', points: 40, text: 'Zeichne etwas, das sich jemand in den Kommentaren gewünscht hat.' },
  { id: 'tag', icon: '📅', title: 'Ein fester Tag', points: 25, text: 'Such dir einen Wochentag aus, an dem du immer postest.' },
];
// Wenn alle Impulse durch sind: Dauerbrenner, je einmal pro Woche
const LOOP = [
  { id: 'woche', icon: '🎬', title: 'Video der Woche', points: 25, text: 'Poste diese Woche mindestens ein Video.' },
  { id: 'experiment', icon: '🧪', title: 'Ein Experiment', points: 30, text: 'Probier diese Woche etwas, das du auf deinem Kanal noch nie gemacht hast.' },
];
const LOOP_L = [{ id: 'woche', icon: '🎬', title: 'Video der Woche', points: 25, text: 'Poste diese Woche ein Video.' }];

// Hannas Aufträge – wiederholbar, cd = frühestens nach so vielen Tagen wieder
const JOBS = [
  { id: 'idee', icon: '💡', title: 'Ideen-Lieferantin', points: 20, cd: 1, text: 'Gib Jesse eine Idee für ein TikTok.' },
  { id: 'machen', icon: '🎬', title: 'Dreh-Tag', points: 30, cd: 2, text: 'Bring Jesse dazu, heute ein TikTok zu machen. Mit allen Mitteln. 😤' },
  { id: 'trend', icon: '📈', title: 'Trend-Scout', points: 20, cd: 2, text: 'Such einen Trend oder Sound raus, der zu Jesse passt, und schick ihn ihm.' },
  { id: 'kommentar', icon: '💬', title: 'Erster Fan', points: 15, cd: 2, text: 'Schreib einen Kommentar unter Jesses neuestes Video.' },
  { id: 'ueberraschung', icon: '🎁', title: 'Überraschungs-Dreh', points: 60, cd: 7, text: 'Bereite ein TikTok für Jesse vor, bei dem er nicht weiß, was passiert. Kamera läuft, bevor er’s checkt.' },
  { id: 'kamera', icon: '📱', title: 'Kamerafrau', points: 35, cd: 3, text: 'Film Jesse bei einem Video – heute führst du Regie.' },
  { id: 'kritik', icon: '🧐', title: 'Ehrliches Feedback', points: 25, cd: 4, text: 'Schau Jesses letztes Video und sag ihm eine Sache, die richtig gut war – und eine, die besser geht.' },
  { id: 'pitch', icon: '🎤', title: 'Pitch-Runde', points: 30, cd: 5, text: 'Lass Jesse dir drei Video-Ideen pitchen. Du entscheidest, welche er dreht.' },
  { id: 'teilen', icon: '📣', title: 'Promo', points: 20, cd: 3, text: 'Schick ein Video von Jesse an jemanden, dem es gefallen könnte.' },
  { id: 'paerchen', icon: '💕', title: 'Pärchen-TikTok', points: 45, cd: 7, text: 'Macht zusammen ein TikTok.' },
  { id: 'motivation', icon: '🔥', title: 'Motivations-Rede', points: 20, cd: 4, text: 'Jesse hat keine Lust? Halte eine kurze, sehr überzeugende Motivations-Rede.' },
  { id: 'location', icon: '📍', title: 'Location-Scout', points: 25, cd: 5, text: 'Find einen neuen Drehort für Jesse – Hauptsache, er war da noch nie.' },
];

const CREATORS = {
  jesse: {
    rival: 'laurin',
    ladder: [250, 500, 1000, 1500, 2500, 4000, 6000, 8000, GOAL],
    imps: JESSE_IMP,
    loop: LOOP,
    text: 'Du hast schon Videos und Follower – jetzt geht’s Stück für Stück Richtung 10.000. Kein starrer Plan: Ich geb dir jeden Tag einen kleinen Impuls, du machst draus, was du willst.',
  },
  laurin: {
    rival: 'jesse',
    ladder: [500, 1000, 2500, 5000, GOAL],
    imps: LAURIN_IMP,
    loop: LOOP_L,
    text: '10.000 Follower. Ganz entspannt, ein Schritt nach dem anderen.',
  },
};
const MANAGERS = { hanna: { star: 'jesse' } };

export const ttCreator = (state) => CREATORS[lower(state?.name)] || null;
export const ttManager = (state) => MANAGERS[lower(state?.name)] || null;

// ---------------------------------------------------------------- Gruppe (Stände der anderen)
const member = (name) => cache.members?.find((m) => lower(m.name) === name) || null;
function ttOf(m) {
  const t = m?.tt;
  if (!t || typeof t !== 'object') return null;
  return { n: num(t.n), s: num(t.s), at10k: Number(t.at10k) || 0, won: t.won === true, d: typeof t.d === 'string' ? t.d.slice(0, 10) : '' };
}
let lastTry = 0;
function keepFresh() {
  if (!hasPass() || cache.loading || Date.now() - lastTry < 120000) return;
  if (cache.members && Date.now() - cache.at < 300000) return;
  lastTry = Date.now();
  refresh()
    .then(() => document.dispatchEvent(new Event('kora-render')))
    .catch(() => {});
}

// ---------------------------------------------------------------- Zustand
function tt(state) {
  if (!state.tt || typeof state.tt !== 'object') state.tt = {};
  const t = state.tt;
  t.log ||= [];
  t.paid ||= {};
  t.imp ||= {};
  t.imp.done ||= {};
  t.imp.skip ||= [];
  return t;
}
function ttm(state) {
  if (!state.ttm || typeof state.ttm !== 'object') state.ttm = {};
  const t = state.ttm;
  t.imp ||= {};
  t.imp.done ||= {};
  t.imp.pos ||= 0;
  t.jobs ||= 0;
  t.prov ||= {};
  return t;
}

// Aktueller Impuls (Creator)
function currentImp(cfg, t) {
  const n = num(t.now);
  const today = dayKey();
  const back = (list) => [...list].sort((a, b) => t.imp.skip.indexOf(a.id) - t.imp.skip.indexOf(b.id));
  const open = back(cfg.imps.filter((x) => !t.imp.done[x.id] && (x.minF || 0) <= n));
  if (open.length) return open[0];
  const loop = back(cfg.loop.filter((x) => !t.imp.done[x.id] || daysBetween(t.imp.done[x.id], today) >= 7));
  return loop[0] || null;
}
// Aktueller Auftrag (Hanna)
function currentJob(m) {
  const today = dayKey();
  for (let k = 0; k < JOBS.length; k++) {
    const j = JOBS[(m.imp.pos + k) % JOBS.length];
    if (!m.imp.done[j.id] || daysBetween(m.imp.done[j.id], today) >= j.cd) return j;
  }
  return null;
}

// Hannas offene Provisionen (für Jesses Meilensteine seit seinem Start)
function provisions(state) {
  const star = ttOf(member(ttManager(state)?.star));
  if (!star) return [];
  const m = ttm(state);
  const ladder = CREATORS[ttManager(state).star].ladder;
  return ladder
    .map((ms, i) => ({ ms, points: round5(msPoints(ladder, i) * PROVISION) }))
    .filter((x) => x.ms <= star.n && x.ms > star.s && !m.prov[x.ms]);
}

// ---------------------------------------------------------------- Ansicht
let editing = false;

function bar(n) {
  return `<div class="main-bar"><i style="width:${Math.min(100, (n / GOAL) * 100).toFixed(1)}%"></i></div>`;
}
function ladderHtml(ladder, n, start) {
  const next = ladder.find((m) => m > n);
  return `<ol class="tt-ladder">${ladder
    .map((m) => `<li class="${m <= n ? 'is-done' : m === next ? 'is-next' : ''}${m <= start ? ' is-pre' : ''}">${m <= n ? '✓ ' : ''}${short(m)}</li>`)
    .join('')}</ol>`;
}
function taskBox(kind, item, { doneToday, canSkip, label }) {
  if (doneToday) return `<div class="tt-imp is-rest"><small>${label}</small><p>✓ Für heute erledigt – morgen gibt’s den nächsten. 🌙</p></div>`;
  if (!item) return `<div class="tt-imp is-rest"><small>${label}</small><p>Gerade nichts offen – schau morgen wieder rein.</p></div>`;
  return `
    <div class="tt-imp">
      <small>${label}</small>
      <strong>${item.icon} ${esc(item.title)}</strong>
      <p>${esc(item.text)}</p>
      <div class="tt-imp-btns">
        <button class="main-go" data-action="${kind}-done" data-id="${item.id}">✓ Erledigt +${item.points}</button>
        ${canSkip ? `<button class="link-btn" data-action="${kind}-skip" data-id="${item.id}">Lieber was anderes</button>` : ''}
      </div>
    </div>`;
}
function form(label, btn, value = '') {
  return `
    <div class="tt-form">
      <label>${label}</label>
      <div class="set-row">
        <input class="ob-input set-input" data-tt-input type="text" inputmode="numeric" pattern="[0-9.]*" placeholder="z. B. 1.234" value="${value}" />
        <button class="set-btn" data-action="tt-save">${btn}</button>
      </div>
    </div>`;
}

function paceLine(t) {
  if (num(t.now) >= GOAL) return 'Du hast es geschafft. 10.000 Leute wollen sehen, was du machst. 💛';
  const today = dayKey();
  const last = t.log.at(-1);
  if (last && daysBetween(last[0], today) >= 7) return `Letztes Update vor ${daysBetween(last[0], today)} Tagen – trag mal neu ein (+${CHECK_POINTS} P).`;
  const old = t.log.find((x) => daysBetween(x[0], today) <= 60);
  const days = old ? daysBetween(old[0], today) : 0;
  if (days < 7) return 'Trag deine Follower ab und zu ein – dann sag ich dir, wie schnell du unterwegs bist.';
  const perWeek = ((num(t.now) - old[1]) / days) * 7;
  if (perWeek <= 0) return 'Gerade geht’s eher seitwärts. Völlig normal – der nächste Impuls hilft vielleicht. 💪';
  const weeks = Math.ceil((GOAL - num(t.now)) / perWeek);
  return `Tempo: +${fmt(perWeek)} pro Woche → bei dem Tempo bist du in ca. ${weeks > 104 ? `${Math.round(weeks / 52)} Jahren` : `${weeks} Wochen`} bei 10k.`;
}

function raceBox(state, cfg) {
  const t = tt(state);
  const rival = cap(cfg.rival);
  const prize = `Wer zuerst 10k hat: <strong>+${RACE_WIN} 🪙</strong> & Titel „TikTok-Champion“`;
  if (!hasPass()) return `<div class="tt-race"><small>🏁 Wettrennen gegen ${rival}</small><p>${prize}. Fürs Rennen brauchst du das Gruppen-Passwort (Kapselautomat).</p></div>`;
  keepFresh();
  const r = ttOf(member(cfg.rival));
  const row = (name, n, me) => `
    <div class="tt-race-row${me ? ' is-me' : ''}">
      <span>${esc(name)}</span><div class="main-bar"><i style="width:${Math.min(100, (n / GOAL) * 100).toFixed(1)}%"></i></div><b>${fmt(n)}</b>
    </div>`;
  let verdict = prize;
  if (t.won) verdict = `🏆 <strong>Du warst schneller als ${rival}!</strong> TikTok-Champion.`;
  else if (t.at10k) verdict = `${rival} war knapp schneller – aber 10k ist 10k! 🎉`;
  else if (r?.at10k) verdict = `🏁 ${rival} hat die 10k zuerst geknackt. Für dich zählt’s trotzdem – weiter geht’s!`;
  return `
    <div class="tt-race">
      <small>🏁 Wettrennen gegen ${rival}</small>
      ${row('Du', num(t.now), true)}
      ${r ? row(rival, r.n, false) : `<p class="tt-muted">${rival} ist noch nicht gestartet.</p>`}
      <p>${verdict}</p>
    </div>`;
}

function creatorCard(state, cfg) {
  const t = tt(state);
  const head = `
    <span class="main-badge">★ Main Quest</span>
    <div class="main-head">
      <span class="main-icon" aria-hidden="true">📱</span>
      <div><h3>10k auf TikTok</h3><p>${esc(cfg.text)}</p></div>
    </div>`;
  if (t.start == null) {
    return `
      <section class="main-quest tt-quest">${head}
        ${form('Wie viele Follower hast du gerade?', 'Los geht’s')}
        <p class="main-note">🏁 Und: ${cap(cfg.rival)} will auch auf 10k. Wer zuerst da ist, bekommt +${RACE_WIN} 🪙 und den Titel „TikTok-Champion“.</p>
      </section>`;
  }
  const n = num(t.now);
  const next = cfg.ladder.find((m) => m > n);
  const nextI = cfg.ladder.indexOf(next);
  const today = dayKey();
  const imp = currentImp(cfg, t);
  let manager = '';
  if (lower(state.name) === 'jesse' && hasPass()) {
    const jobs = num(member('hanna')?.ttm?.jobs, 99999);
    if (jobs) manager = `<p class="tt-muted">💼 Deine Managerin Hanna hat schon ${jobs} ${jobs === 1 ? 'Auftrag' : 'Aufträge'} für dich erledigt.</p>`;
  }
  return `
    <section class="main-quest tt-quest">${head}
      <div class="tt-count"><strong>${fmt(n)}</strong><span>/ 10.000 Follower</span>
        <button class="link-btn" data-action="tt-edit">${editing ? 'Abbrechen' : '📈 Aktualisieren'}</button></div>
      ${editing ? form('Wie viele sind es jetzt?', 'Speichern') : ''}
      ${bar(n)}
      <span class="main-sum">${next ? `Nächstes Ziel: ${fmt(next)} · noch ${fmt(next - n)} · +${msPoints(cfg.ladder, nextI)} P` : '🏆 10k geknackt! Legendär.'}</span>
      ${ladderHtml(cfg.ladder, n, num(t.start))}
      <p class="tt-muted">${paceLine(t)}</p>
      ${taskBox('tt-imp', imp, { doneToday: t.imp.day === today, canSkip: t.imp.skipDay !== today, label: '💡 Koras Impuls für heute' })}
      ${raceBox(state, cfg)}
      ${manager}
    </section>`;
}

function managerCard(state, mg) {
  const m = ttm(state);
  const star = cap(mg.star);
  const today = dayKey();
  let status;
  if (!hasPass()) {
    status = `<p class="tt-muted">Um ${star}s Stand zu sehen, brauchst du das Gruppen-Passwort (Kapselautomat).</p>`;
  } else {
    keepFresh();
    const s = ttOf(member(mg.star));
    const rival = ttOf(member(CREATORS[mg.star].rival));
    const rivalName = cap(CREATORS[mg.star].rival);
    if (!s) {
      status = `<p class="tt-muted">${star} hat seine Follower noch nicht eingetragen. Erster Auftrag, ganz inoffiziell: Sorg dafür, dass er seine Main Quest startet. 😤</p>`;
    } else {
      const ladder = CREATORS[mg.star].ladder;
      const next = ladder.find((x) => x > s.n);
      const open = provisions(state);
      const sum = open.reduce((a, x) => a + x.points, 0);
      let race = `🏁 ${star} gegen ${rivalName}${rival ? ` (${fmt(rival.n)})` : ''}: Gewinnt ${star}, bekommst du <strong>+${MANAGER_BONUS} 🪙</strong> Managerin-Bonus.`;
      if (s.won) race = m.bonus ? '🏆 Jesse hat das Rennen gewonnen – dank dir. Managerin des Jahres! 💼' : '';
      else if (rival?.at10k) race = `🏁 ${rivalName} war zuerst bei 10k. Egal – ${star} schafft’s trotzdem, mit dir.`;
      status = `
        <div class="tt-count"><strong>${fmt(s.n)}</strong><span>/ 10.000 · ${star}s Follower${s.d ? ` · Stand ${s.d === today ? 'heute' : new Date(`${s.d}T12:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })}` : ''}</span></div>
        ${bar(s.n)}
        <span class="main-sum">${next ? `Nächstes Ziel: ${fmt(next)} · noch ${fmt(next - s.n)}` : '🏆 10k geknackt!'}</span>
        ${ladderHtml(ladder, s.n, s.s)}
        ${sum ? `<button class="main-go tt-prov" data-action="ttm-prov">💼 Provision abholen +${fmt(sum)} P</button>` : s.n < GOAL ? '<p class="tt-muted">Für jeden Meilenstein, den Jesse knackt, bekommst du Provision. 💼</p>' : ''}
        ${s.won && !m.bonus ? `<button class="main-go tt-prov" data-action="ttm-bonus">🏆 Managerin-Bonus abholen +${MANAGER_BONUS} 🪙</button>` : ''}
        ${race ? `<p class="tt-muted">${race}</p>` : ''}`;
    }
  }
  return `
    <section class="main-quest tt-quest">
      <span class="main-badge">★ Main Quest</span>
      <div class="main-head">
        <span class="main-icon" aria-hidden="true">💼</span>
        <div><h3>Managerin: ${star} auf 10k</h3><p>${star} will 10.000 Follower auf TikTok. Du bist seine Managerin – ohne dich schafft er das nie. (Sag ihm das aber nicht. 🤫)</p></div>
      </div>
      ${status}
      ${taskBox('ttm-job', currentJob(m), { doneToday: m.imp.day === today, canSkip: m.imp.skipDay !== today, label: '📋 Auftrag des Tages' })}
      ${m.jobs ? `<p class="tt-muted">Schon ${m.jobs} ${m.jobs === 1 ? 'Auftrag' : 'Aufträge'} erledigt.</p>` : ''}
    </section>`;
}

export function tiktokCard(state) {
  const c = ttCreator(state);
  if (c) return creatorCard(state, c);
  const mg = ttManager(state);
  if (mg) return managerCard(state, mg);
  return '';
}

// ---------------------------------------------------------------- Aktionen
// Gibt zurück: { awards: [Eintrag …], toast?: { html, mood }, confetti? } oder null (nicht zuständig)
export function tiktokAction(btn, state) {
  const a = btn.dataset.action;
  const today = dayKey();
  const cfg = ttCreator(state);
  const mg = ttManager(state);
  const out = { awards: [] };

  if (a === 'tt-edit') {
    editing = !editing;
    return out;
  }
  if (a === 'tt-save' && cfg) {
    const raw = document.querySelector('[data-tt-input]')?.value || '';
    const clean = raw.replace(/[.\s,']/g, '');
    if (!/^\d+$/.test(clean)) return { awards: [], toast: { html: 'Bitte nur die Zahl eintragen 🙂', mood: 'question' } };
    const n = num(clean);
    const t = tt(state);
    editing = false;
    const prevDay = t.log.at(-1)?.[0];
    if (t.start == null || (t.log.length === 1 && prevDay === today && !Object.values(t.paid).some((d) => d !== 'pre'))) {
      // Start (am ersten Tag noch korrigierbar)
      t.start = n;
      t.paid = {};
      cfg.ladder.forEach((m) => m <= n && (t.paid[m] = 'pre'));
    }
    t.now = n;
    t.log = [...t.log.filter((x) => x[0] !== today), [today, n]].slice(-60);
    if (prevDay && prevDay !== today && daysBetween(prevDay, today) >= 7) {
      out.awards.push({ task: 'tt:check', cat: 'soziales', variant: 0, label: '📈 Follower-Check', points: CHECK_POINTS });
    }
    cfg.ladder.forEach((m, i) => {
      if (m <= n && m > t.start && !t.paid[m]) {
        t.paid[m] = today;
        out.awards.push({ task: `tt:ms:${m}`, cat: 'soziales', variant: 0, label: `📱 ${fmt(m)} Follower!`, points: msPoints(cfg.ladder, i) });
      }
    });
    // 🏁 10k: Wer war zuerst?
    if (n >= GOAL && !t.at10k && t.start < GOAL) {
      t.at10k = Date.now();
      const r = ttOf(member(cfg.rival));
      if (r?.at10k && r.at10k < t.at10k) {
        state.tokens = (state.tokens || 0) + RACE_SECOND;
        out.toast = { html: `<strong>10.000 Follower! 🎉</strong><br />${cap(cfg.rival)} war knapp schneller – Trostpreis +${RACE_SECOND} 🪙`, mood: 'cheer' };
      } else {
        t.won = true;
        state.tokens = (state.tokens || 0) + RACE_WIN;
        out.toast = { html: `<strong>🏆 ERSTER BEI 10K!</strong><br />Du warst schneller als ${cap(cfg.rival)}: +${RACE_WIN} 🪙 & Titel „TikTok-Champion“`, mood: 'starry' };
      }
      out.confetti = true;
    } else if (!out.awards.length) {
      out.toast = { html: `Eingetragen: <strong>${fmt(n)}</strong> Follower 📈`, mood: 'wink' };
    }
    return out;
  }
  if ((a === 'tt-imp-done' || a === 'tt-imp-skip') && cfg) {
    const t = tt(state);
    const imp = currentImp(cfg, t);
    if (!imp || imp.id !== btn.dataset.id) return out;
    if (a === 'tt-imp-skip') {
      if (t.imp.skipDay === today) return out;
      t.imp.skip = [...t.imp.skip.filter((x) => x !== imp.id), imp.id];
      t.imp.skipDay = today;
      return out;
    }
    if (t.imp.day === today) return out;
    t.imp.done[imp.id] = today;
    t.imp.day = today;
    out.awards.push({ task: `tt:imp:${imp.id}`, cat: 'soziales', variant: 0, label: `💡 ${imp.title}`, points: imp.points });
    return out;
  }
  if ((a === 'ttm-job-done' || a === 'ttm-job-skip') && mg) {
    const m = ttm(state);
    const job = currentJob(m);
    if (!job || job.id !== btn.dataset.id) return out;
    const next = (JOBS.indexOf(job) + 1) % JOBS.length;
    if (a === 'ttm-job-skip') {
      if (m.imp.skipDay === today) return out;
      m.imp.pos = next;
      m.imp.skipDay = today;
      return out;
    }
    if (m.imp.day === today) return out;
    m.imp.done[job.id] = today;
    m.imp.day = today;
    m.imp.pos = next;
    m.jobs++;
    out.awards.push({ task: `ttm:job:${job.id}`, cat: 'soziales', variant: 0, label: `💼 ${job.title}`, points: job.points });
    return out;
  }
  if (a === 'ttm-prov' && mg) {
    const m = ttm(state);
    for (const x of provisions(state)) {
      m.prov[x.ms] = today;
      out.awards.push({ task: `ttm:prov:${x.ms}`, cat: 'soziales', variant: 0, label: `💼 Provision: ${cap(mg.star)} hat ${fmt(x.ms)}`, points: x.points });
    }
    return out;
  }
  if (a === 'ttm-bonus' && mg) {
    const m = ttm(state);
    const s = ttOf(member(mg.star));
    if (!s?.won || m.bonus) return out;
    m.bonus = today;
    state.tokens = (state.tokens || 0) + MANAGER_BONUS;
    out.toast = { html: `<strong>💼 Managerin des Jahres!</strong><br />${cap(mg.star)} hat das Rennen gewonnen: +${MANAGER_BONUS} 🪙`, mood: 'starry' };
    out.confetti = true;
    return out;
  }
  return null;
}
