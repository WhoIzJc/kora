// 🏋️‍♀️ Maggies Gym-Routine (sie hat eine Mitgliedschaft – die soll sich lohnen)
//
// state.gym = { days: { 'JJJJ-MM-TT': 1 }, goal: 2 (Besuche pro Woche), paid: { 's:10': Tag, 'w:2027-01-04': Tag }, best }
// – Pro Besuch +30 P (Sport), einmal am Tag, nachtragen bis gestern.
// – Wochenziel geschafft → +25 P. Serie = Wochen am Stück mit Ziel geschafft.
// – Etappen nach Besuchen insgesamt (Formel wie beim Detox).
// – Wer länger nicht da war, bekommt einen Comeback-Bonus statt eines schlechten Gewissens.
import { today, addDays, daysBetween, ladderPoints } from './detox.js';

const WHO = ['maggie'];
const VISIT = 30;
const WEEK_BONUS = 25;
const COMEBACK = 15; // nach ≥ 10 Tagen Pause
const LADDER = [1, 5, 10, 20, 30, 50, 75, 100, 150];
const TOTAL = 1500;
const fmt = (n) => Math.round(n).toLocaleString('de-DE');

export const hasGym = (state) => WHO.includes(String(state.name || '').trim().toLowerCase());

function gym(state) {
  state.gym = state.gym || {};
  const g = state.gym;
  g.days = g.days || {};
  g.paid = g.paid || {};
  g.goal = g.goal || 3; // Maggie: 3× die Woche Fitti, sonst Yoga
  return g;
}
const monday = (d) => addDays(d, -((new Date(`${d}T12:00`).getDay() + 6) % 7));
const weekCount = (g, mon) => Array.from({ length: 7 }, (_, i) => addDays(mon, i)).filter((k) => g.days[k]).length;

function weekStreak(g, t) {
  let mon = monday(t);
  let n = weekCount(g, mon) >= g.goal ? 1 : 0; // diese Woche zählt erst, wenn geschafft
  mon = addDays(mon, -7);
  while (weekCount(g, mon) >= g.goal) {
    n++;
    mon = addDays(mon, -7);
  }
  return n;
}

export function gymInfo(state) {
  if (!hasGym(state)) return null;
  const g = gym(state);
  const t = today();
  const all = Object.keys(g.days).sort();
  const last = all.at(-1);
  return {
    total: all.length,
    week: weekCount(g, monday(t)),
    goal: g.goal,
    lastWeek: weekCount(g, addDays(monday(t), -7)),
    gap: last ? daysBetween(last, t) : null,
    streak: weekStreak(g, t),
    today: !!g.days[t],
  };
}

export function gymCard(state) {
  if (!hasGym(state)) return '';
  const g = gym(state);
  const t = today();
  const info = gymInfo(state);
  const mon = monday(t);
  const dots = Array.from({ length: 7 }, (_, i) => {
    const k = addDays(mon, i);
    return `<span class="gym-d ${g.days[k] ? 'is-on' : ''} ${k === t ? 'is-today' : ''}">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][i]}</span>`;
  }).join('');
  const i = LADDER.findIndex((n) => !g.paid[`s:${n}`]);
  const nx = i < 0 ? null : { n: LADDER[i], pts: ladderPoints(LADDER, TOTAL, i) };
  const prevN = i > 0 ? LADDER[i - 1] : 0;
  const pct = nx ? Math.max(0, Math.min(1, (info.total - prevN) / (nx.n - prevN))) : 1;
  const y = addDays(t, -1);
  const canY = !g.days[y];
  let help = '';
  if (info.gap != null && info.gap >= 10) help = `👋 ${info.gap} Tage nicht da gewesen – kein Ding. Geh heute nur kurz hin, 20 Minuten zählen voll. Comeback-Bonus +${COMEBACK} 💪`;
  else if (info.week < g.goal && info.lastWeek < g.goal && info.lastWeek > 0) help = `Letzte Woche ${info.lastWeek}/${g.goal} – passiert. Neue Woche, neue Chance 🖤`;
  else if (info.week >= g.goal) help = `✅ Wochenziel geschafft! Alles jetzt ist Bonus 💅`;
  const left = 7 - ((new Date(`${t}T12:00`).getDay() + 6) % 7) - 1;
  return `
    <section class="main-quest gym" style="--color:#c0392b">
      <span class="main-badge">★ Main Quest</span>
      <div class="main-head">
        <span class="main-icon" aria-hidden="true">🏋️‍♀️</span>
        <div><h3>Gym-Queen</h3><p>Die Mitgliedschaft bezahlt sich nicht von allein. Regelmäßig hin – Woche für Woche.</p></div>
      </div>
      <div class="dx-stats">
        <div><b>${info.week}/${g.goal}</b><span>diese Woche</span></div>
        <div><b>${info.streak}</b><span>Wochen am Stück</span></div>
        <div><b>${info.total}</b><span>Besuche</span></div>
      </div>
      <div class="gym-week">${dots}</div>
      ${
        info.today
          ? `<p class="dx-logged">✅ Heute im Gym gewesen. Queen.</p>${canY ? `<div class="dx-days"><button class="dx-day" data-action="gym-done" data-day="${y}">+ Gestern auch</button></div>` : ''}`
          : `<div class="dx-btns">
              <button class="dx-free" data-action="gym-done" data-day="${t}">🏋️‍♀️ War heute im Gym</button>
              ${canY ? `<button class="dx-slip" data-action="gym-done" data-day="${y}">Gestern</button>` : ''}
            </div>`
      }
      ${help ? `<p class="dx-help">${help}</p>` : info.week < g.goal && left >= 0 ? `<p class="dx-help">Noch ${g.goal - info.week}× bis zum Wochenziel (+${WEEK_BONUS} P) – ${left === 0 ? 'heute ist der letzte Tag' : `${left + 1} Tage Zeit`}.</p>` : ''}
      ${
        nx
          ? `<div class="main-bar"><i style="width:${pct * 100}%"></i></div>
             <span class="main-sum">Nächste Etappe: ${nx.n} Besuche · noch ${nx.n - info.total} · +${fmt(nx.pts)} P</span>`
          : '<p class="main-win">🏆 150 Besuche. Das Gym gehört dir.</p>'
      }
      <div class="dx-meta"><span>Wochenziel:</span>${[2, 3, 4]
        .map((n) => `<button class="dx-day ${g.goal === n ? 'is-on' : ''}" data-action="gym-goal" data-n="${n}">${n}×</button>`)
        .join('')}</div>
      <p class="main-note">Pro Besuch +${VISIT} P, Wochenziel +${WEEK_BONUS} P. Eine Woche verpasst? Die Etappen bleiben, die nächste Woche zählt einfach neu.</p>
    </section>`;
}

export function gymAction(btn, state) {
  if (!hasGym(state)) return null;
  const a = btn.dataset.action;
  const g = gym(state);
  const out = { awards: [] };
  if (a === 'gym-goal') {
    g.goal = Number(btn.dataset.n) || 2;
    return out;
  }
  if (a !== 'gym-done') return null;
  const t = today();
  const day = btn.dataset.day;
  if (g.days[day] || (day !== t && day !== addDays(t, -1))) return out;
  const before = Object.keys(g.days).sort().at(-1);
  g.days[day] = 1;
  const pay = (k, label, points) => {
    if (g.paid[k]) return;
    g.paid[k] = t;
    out.awards.push({ task: `gym:${k}`, cat: 'sport', variant: 0, label, points, undo: ['gym', 'paid', k] });
  };
  if (before && daysBetween(before, day) >= 10) {
    out.awards.push({ task: 'gym:comeback', cat: 'sport', variant: 0, label: '💪 Gym-Comeback', points: COMEBACK });
  }
  const mon = monday(day);
  if (weekCount(g, mon) >= g.goal) pay(`w:${mon}`, `🏋️‍♀️ Wochenziel: ${g.goal}× im Gym!`, WEEK_BONUS);
  const total = Object.keys(g.days).length;
  LADDER.forEach((n, i) => total >= n && pay(`s:${n}`, `🏋️‍♀️ ${n} ${n === 1 ? 'Gym-Besuch' : 'Gym-Besuche'}!`, ladderPoints(LADDER, TOTAL, i)));
  g.best = Math.max(g.best || 0, weekStreak(g, t));
  if (out.awards.some((e) => /gym:s:/.test(e.task))) out.confetti = true;
  out.awards.push({ task: 'maggie-gym', cat: 'sport', variant: 0, label: `🏋️‍♀️ Im Gym gewesen${day === t ? '' : ' (gestern)'}`, points: VISIT, undo: ['gym', 'days', day] });
  return out;
}

