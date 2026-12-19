// 🌅 „Dein Tag“ – ganz oben auf der Startseite. Beantwortet die drei Fragen, für die man die App öffnet:
//   1. Wie weit bin ich heute?            → Punkte-Kreis (mit gekauftem Kreis-Design) + „Noch X P“
//   2. Läuft meine Serie?                  → 🔥 Serie, auch BEVOR sie reißt (vorher sah man sie nur beim Reißen)
//   3. Was mache ich als Nächstes?         → Kora schlägt 3 Quests vor, ein Tipp = abgehakt
//
// Die Vorschläge lernen aus den letzten 14 Tagen (so lange bleiben Einträge gespeichert):
// was du oft machst, was du meist um diese Uhrzeit / an diesem Wochentag machst, welche
// Kategorie heute noch leer ist. Neue Leute ohne Verlauf bekommen tägliche Quests aus
// verschiedenen Kategorien. Gleiche Kategorie zweimal wird abgewertet (Abwechslung).
import { categories, activeCategories } from './categories.js';
import { allTasks, taskActive, taskFull, variantState } from './tasks.js';
import { dayPoints, todayPoints, entriesToday, dayKey } from './store.js';
import { streakOf, activeDay } from './streak.js';
import { esc, hash } from './util.js';

const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const HOUR_WINDOW = 2; // ± Stunden, die als „um diese Zeit“ zählen
export const STREAK_STEPS = [3, 7, 14, 30, 50, 100, 180, 365, 500, 1000];

// ---------- Kora schlägt vor ----------

function habitStats(state) {
  const today = dayKey();
  const now = new Date();
  const hour = now.getHours();
  const wd = now.getDay();
  const stats = {};
  for (const e of state.entries || []) {
    if (!e.task || e.day === today) continue;
    const s = (stats[e.task] ||= { n: 0, hour: 0, wd: 0, days: new Set(), v: {} });
    s.n++;
    s.days.add(e.day);
    const d = new Date(e.t);
    const dh = Math.abs(d.getHours() - hour);
    if (Math.min(dh, 24 - dh) <= HOUR_WINDOW) s.hour++;
    if (d.getDay() === wd) s.wd++;
    if (typeof e.variant === 'number') s.v[e.variant] = (s.v[e.variant] || 0) + 1;
  }
  return stats;
}

// Welche Option? Die, die du am häufigsten nimmst – sonst die erste, die heute noch geht
function pickVariant(task, today, s) {
  const open = task.variants.map((_, i) => i).filter((i) => !variantState(task, i, today).disabled);
  if (!open.length) return null;
  if (s) {
    const fav = open.slice().sort((a, b) => (s.v[b] || 0) - (s.v[a] || 0))[0];
    if (s.v[fav]) return fav;
  }
  return open[0];
}

export function suggestQuests(state, n = 3) {
  const today = entriesToday(state);
  const pts = dayPoints(state);
  const cats = new Set(activeCategories(state).map((c) => c.id));
  const stats = habitStats(state);
  const seed = dayKey();
  const wdName = WEEKDAYS[new Date().getDay()];

  const pool = [];
  for (const t of allTasks()) {
    if (!cats.has(t.cat) || t.journal || t.internal || !taskActive(state, t) || taskFull(t, today)) continue;
    const s = stats[t.id];
    const variant = pickVariant(t, today, s);
    if (variant == null) continue;
    const doneToday = today.filter((e) => e.task === t.id).length;
    const days = s ? s.days.size : 0;
    const timing = s && s.n ? s.hour / s.n : 0;
    // Punkte für den Vorschlag – alles weich gewichtet, damit kein Faktor alleine gewinnt
    let score = Math.min(days / 7, 1) * 3; // Gewohnheit: an wie vielen der letzten Tage gemacht
    score += timing * 2 * Math.min(days / 2, 1); // um diese Uhrzeit (erst ab 2 Tagen aussagekräftig)
    score += Math.min(s?.wd || 0, 2) * 0.4; // gleicher Wochentag
    if (!pts[t.cat]) score += 1.2; // Kategorie heute noch leer
    if (t.daily) score += 0.5; // tägliche Quests passen immer
    if (t.personal) score += 0.3; // nur für dich gemacht
    score -= doneToday * 1.5; // heute schon gemacht → lieber was anderes (je öfter, desto weiter hinten)
    score += (hash(seed + t.id) % 100) / 300; // kleine Tages-Würze, damit's nicht immer gleich ist
    let why;
    if (timing >= 0.5 && days >= 2) why = 'Machst du meist um diese Zeit';
    else if (days >= 5) why = `Dein Klassiker · an ${days} der letzten 14 Tage`;
    else if (!pts[t.cat]) why = `Heute noch nichts in ${categories.find((c) => c.id === t.cat)?.short || 'dieser Kategorie'}`;
    else if (s?.wd) why = `Typisch für ${wdName}`;
    else if (t.personal) why = 'Nur für dich';
    else why = t.note || 'Schneller Punkt';
    pool.push({ task: t, variant, score, why });
  }

  // Gierig auswählen, gleiche Kategorie danach abwerten → Abwechslung
  const picked = [];
  const used = {};
  while (picked.length < n && pool.length) {
    pool.forEach((p) => (p.adj = p.score - (used[p.task.cat] || 0) * 1.5));
    pool.sort((a, b) => b.adj - a.adj);
    const best = pool.shift();
    picked.push(best);
    used[best.task.cat] = (used[best.task.cat] || 0) + 1;
  }
  return picked;
}

function nextList(state) {
  const list = suggestQuests(state);
  if (!list.length) {
    return `<p class="today-empty">Alles erledigt, was heute geht – Kora ist beeindruckt 🌿</p>`;
  }
  const today = entriesToday(state);
  return `<ul class="today-list">${list
    .map(({ task, variant, why }) => {
      const cat = categories.find((c) => c.id === task.cat);
      const v = task.variants[variant];
      const label = task.variants.length > 1 ? `${task.name} · ${v.label}` : task.name;
      const st = variantState(task, variant, today);
      return `
      <li>
        <button class="tq" data-action="complete" data-task="${esc(task.id)}" data-variant="${variant}" style="--color:${cat?.color || 'var(--accent)'}">
          <span class="tq-ico" aria-hidden="true">${esc(task.icon || '•')}</span>
          <span class="tq-txt"><b>${esc(label)}</b><small>${esc(why)}</small></span>
          <span class="tq-pts">${v.count ? '✎ ' : ''}+${st.points}</span>
        </button>
      </li>`;
    })
    .join('')}</ul>`;
}

// ---------- Serie ----------

export function streakInfo(state) {
  const n = streakOf(state);
  const todayDone = activeDay(state, dayKey());
  const next = STREAK_STEPS.find((s) => s > n) || null;
  return { n, todayDone, next };
}

function streakLine(state) {
  const { n, todayDone, next } = streakInfo(state);
  if (!n && !todayDone) return `<span class="today-streak is-off">🔥 Eine Quest heute startet deine Serie</span>`;
  const left = next ? next - n : 0;
  const goal = next && left <= Math.max(3, Math.ceil(next * 0.2)) ? ` · noch ${left} bis ${next}` : '';
  if (!todayDone) return `<span class="today-streak is-open">🔥 ${n} ${n === 1 ? 'Tag' : 'Tage'} in Folge · heute noch offen</span>`;
  return `<span class="today-streak">🔥 ${n} ${n === 1 ? 'Tag' : 'Tage'} in Folge${goal}</span>`;
}

// ---------- Karte ----------

// Standard-Design: Kreis links, Text rechts, darunter „Als Nächstes“
export function todayCard(state, ringHtml) {
  const pts = todayPoints(state);
  const goal = state.dailyGoal || 100;
  const left = Math.max(0, goal - pts);
  return `
    <section class="today" aria-label="Dein Tag">
      <div class="today-top">
        ${ringHtml}
        <div class="today-txt">
          ${left ? `<strong>Noch ${left} P</strong><span>bis zum Tagesziel von ${goal}</span>` : `<strong>Geschafft! 🎉</strong><span>Tagesziel von ${goal} erreicht – alles ab jetzt ist Bonus</span>`}
          ${streakLine(state)}
        </div>
      </div>
      ${nextBlock(state)}
    </section>`;
}

// Test-Design „Klar“ hat schon einen Kreis oben – dort nur Serie + Vorschläge
export function todayNext(state) {
  return `<section class="today today-plain" aria-label="Als Nächstes">${streakLine(state)}${nextBlock(state)}</section>`;
}

function nextBlock(state) {
  return `
    <div class="today-next">
      <div class="today-next-head"><span>Als Nächstes</span><a href="#/quests">Alle Quests ›</a></div>
      ${nextList(state)}
    </div>`;
}

// ---------- 🎉 Tagesziel-Moment ----------
// Wird einmal am Tag gezeigt, wenn das Tagesziel geknackt wird – mit kleinem Tagesrückblick.
export function goalRecap(state) {
  const today = entriesToday(state);
  const pts = todayPoints(state);
  const byCat = dayPoints(state);
  const tok = today.reduce((a, e) => a + (e.tok || 0), 0);
  const big = today.slice().sort((a, b) => b.points - a.points)[0];
  const { n } = streakInfo(state);
  const max = Math.max(1, ...categories.map((c) => byCat[c.id] || 0));
  const bars = categories
    .filter((c) => byCat[c.id])
    .map(
      (c) => `<span class="gr-row" style="--color:${c.color}"><i>${c.icon}</i><span class="gr-bar"><b style="width:${Math.round(((byCat[c.id] || 0) / max) * 100)}%"></b></span><em>${byCat[c.id]}</em></span>`
    )
    .join('');
  return `<strong class="gr-title">Tagesziel geknackt! 🎉</strong>
    <span class="gr-sub">${today.length} ${today.length === 1 ? 'Quest' : 'Quests'} · ${pts} P · +${tok} 🪙${n ? ` · 🔥 ${n} ${n === 1 ? 'Tag' : 'Tage'}` : ''}</span>
    <span class="gr-bars">${bars}</span>
    ${big ? `<span class="gr-best">Größter Brocken: <b>${esc(big.label)}</b> (+${big.points})</span>` : ''}
    <span class="gr-note">Alles ab jetzt ist Bonus – für Level und Tokens.</span>`;
}
