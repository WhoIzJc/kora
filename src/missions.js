// 📨 Missionen für Freunde: Du schreibst jemandem eine eigene Quest und zahlst die Belohnung aus deinen Tokens.
// – Beim Abschicken werden die Tokens beiseitegelegt. Erledigt → die Person bekommt sie (+ ein paar Punkte).
//   Abgelehnt / aufgegeben / zurückgezogen → du bekommst sie zurück.
// – Läuft über das verschlüsselte Postfach (gifts-Tabelle): kind 'mission', 'mission-back', 'mission-done'.
// state.missions    = [{ id, from, fromId, text, reward, at, status: 'new' | 'active' }]   (an mich)
// state.missionsOut = [{ id, to, toId, text, reward, at }]                                  (von mir)
import { cache, refresh, sendGift, takeGift, inbox, hasPass } from './cloud.js';
import { loadState, saveState } from './store.js';
import { esc } from './util.js';
import { categories } from './categories.js';

export const MISSION_MAX = 200;
export const MISSION_POINTS = 15; // für die Person, die sie erledigt
const QUICK = [10, 50, 100, 500]; // Schnellwahl – frei eintippen geht immer (bis zu allen eigenen Tokens)
const MAX_OPEN = 5; // so viele offene Missionen darf man gleichzeitig verschickt haben
const cap = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
const others = () => (cache.members || []).filter((m) => !m.me);

let draft = null; // { id, name, reward }

async function ensureMembers() {
  if (!cache.members && !cache.loading && !cache.error) await refresh();
  for (let i = 0; cache.loading && i < 40; i++) await new Promise((r) => setTimeout(r, 250));
}

// ---------------------------------------------------------------- Dialoge (Kora fragt nach)
export const MISSION_DIALOGS = {
  mission: {
    wait: () => (hasPass() && !cache.members && !cache.error ? ensureMembers() : null),
    mood: () => (hasPass() ? 'starry' : 'question'),
    text: (state) => {
      if (!hasPass()) return 'Dafür musst du in der Freundesgruppe sein: Im Tab <strong>🏆 Freunde</strong> das Gruppen-Passwort eingeben.';
      if ((state.missionsOut || []).length >= MAX_OPEN) return `Du hast schon ${MAX_OPEN} Missionen unterwegs. Warte, bis die erledigt sind 😉`;
      if (!cache.members) return cache.error ? 'Ich komm gerade nicht zu den anderen durch – bist du online? 📶' : 'Moment, ich schau, wer da ist … 👀';
      return 'Wem willst du eine Mission geben? 📨 Du schreibst die Aufgabe, und die Belohnung zahlst du aus deinen Tokens.';
    },
    options: (state) => {
      if (!hasPass()) return [{ label: '🏆 Zu den Freunden', go: '#/freunde' }, { label: 'Zurück', close: true }];
      if ((state.missionsOut || []).length >= MAX_OPEN || !cache.members) return [{ label: 'Okay', close: true }];
      return [
        ...others()
          .slice()
          .sort((a, b) => a.name.localeCompare(b.name, 'de'))
          .map((m) => ({ label: esc(cap(m.name)), set: () => { draft = { id: m.id, name: m.name, reward: 0 }; }, next: 'missionReward' })),
        { label: 'Zurück', close: true },
      ];
    },
  },
  missionReward: {
    mood: 'wink',
    text: (state) => `Was zahlst du ${esc(cap(draft?.name))}, wenn die Mission erledigt ist? Du hast ${Math.floor(state.tokens || 0).toLocaleString('de-DE')} 🪙 – du kannst bis zu allem geben. Die Tokens lege ich solange beiseite.
      <span class="dlg-num"><input class="dlg-input" data-dlg-input type="text" inputmode="numeric" autocomplete="off" placeholder="0" /><em>🪙</em></span>
      <small class="dlg-hint">Leer lassen = nur Ruhm &amp; Ehre (0 🪙)</small>`,
    options: (state) => {
      const have = Math.floor(state.tokens || 0);
      return [
        { label: '✓ Weiter', run: (raw) => setReward(raw, have) },
        ...QUICK.filter((r) => r < have).map((r) => ({ label: `${r} 🪙`, set: () => { if (draft) draft.reward = r; }, next: 'missionWrite' })),
        ...(have > 0 ? [{ label: `Alles (${have.toLocaleString('de-DE')} 🪙)`, set: () => { if (draft) draft.reward = have; }, next: 'missionWrite' }] : []),
        { label: 'Andere Person', next: 'mission' },
      ];
    },
  },
  missionWrite: {
    mood: 'love',
    text: () =>
      draft
        ? `Was soll ${esc(cap(draft.name))} machen?${draft.reward ? ` (Belohnung: ${draft.reward} 🪙)` : ''}
          <textarea class="dlg-input" data-dlg-input maxlength="${MISSION_MAX}" rows="3" placeholder="z. B. Spiel mir morgen einen Song auf dem Bass vor 🎸"></textarea>
          <small class="dlg-hint">Kurz und machbar ist am besten. Annehmen oder ablehnen darf die Person selbst.</small>`
        : 'Hoppla, ich hab vergessen, an wen … 🙈',
    options: () => (draft ? [{ label: '📨 Mission verschicken', run: sendMission }, { label: 'Zurück', next: 'missionReward' }] : [{ label: 'Nochmal', next: 'mission' }]),
  },
  missionSent: {
    mood: 'jump',
    text: () => `Unterwegs! 📨 Sobald ${esc(cap(draft?.name))} Kora öffnet, liegt die Mission bei den Quests.`,
    options: [{ label: '📨 Noch eine', next: 'mission' }, { label: 'Danke, Kora!', close: true }],
  },
  missionFail: {
    mood: 'sad',
    text: 'Ich bin nicht durchgekommen 😢 Deine Tokens hast du zurück. Bist du online?',
    options: [{ label: 'Nochmal', next: 'missionWrite' }, { label: 'Später', close: true }],
  },
};

// Freier Betrag: ganze Zahl von 0 bis zu allen Tokens, die man hat
function setReward(raw, have) {
  const t = String(raw || '').trim().replace(/[.\s]/g, '');
  const n = t === '' ? 0 : Number(t);
  if (!draft || !Number.isInteger(n) || n < 0 || n > have) return null; // Feld wackelt
  draft.reward = n;
  return 'missionWrite';
}

async function sendMission(text) {
  const msg = String(text || '').trim().slice(0, MISSION_MAX);
  if (!msg || !draft) return null;
  const s = loadState();
  const reward = Math.min(draft.reward || 0, Math.floor(s.tokens || 0));
  const mid = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  s.tokens = (s.tokens || 0) - reward; // beiseitelegen
  s.missionsOut = [...(s.missionsOut || []), { id: mid, to: draft.name, toId: draft.id, text: msg, reward, at: Date.now() }];
  saveState(s);
  try {
    await sendGift(draft.id, { kind: 'mission', mid, text: msg, reward, fromName: s.name.trim() });
    return 'missionSent';
  } catch {
    const s2 = loadState();
    s2.tokens = (s2.tokens || 0) + reward;
    s2.missionsOut = (s2.missionsOut || []).filter((m) => m.id !== mid);
    saveState(s2);
    return 'missionFail';
  }
}

// ---------------------------------------------------------------- Postfach (aus trade.js → syncInbox)
export async function receiveMissions() {
  const msgs = [];
  for (const g of inbox.gifts.filter((x) => x.incoming && String(x.kind).startsWith('mission'))) {
    if (!(await takeGift(g.id).catch(() => false))) continue;
    const s = loadState();
    const from = String(cache.nameOf?.get(g.sender) || g.fromName || 'Jemand').slice(0, 20);
    const mid = String(g.mid || '').slice(0, 20);
    if (g.kind === 'mission') {
      const text = String(g.text || '').trim().slice(0, MISSION_MAX);
      if (!text || (s.missions || []).some((m) => m.id === mid)) continue;
      const reward = Math.max(0, Math.floor(Number(g.reward) || 0));
      s.missions = [...(s.missions || []), { id: mid, from, fromId: g.sender, text, reward, at: Date.now(), status: 'new' }];
      msgs.push(`<strong>📨 ${esc(cap(from))} hat dir eine Mission geschickt!</strong> Schau bei den Quests.`);
    } else {
      const out = (s.missionsOut || []).find((m) => m.id === mid);
      if (!out) continue;
      s.missionsOut = s.missionsOut.filter((m) => m.id !== mid);
      if (g.kind === 'mission-back') {
        s.tokens = (s.tokens || 0) + out.reward;
        msgs.push(`${esc(cap(out.to))} hat deine Mission ${g.reason === 'giveup' ? 'aufgegeben' : 'abgelehnt'}${out.reward ? ` – deine ${out.reward} 🪙 sind zurück` : ''}.`);
      } else if (g.kind === 'mission-done') {
        msgs.push(`<strong>✅ ${esc(cap(out.to))} hat deine Mission erledigt!</strong> „${esc(out.text.slice(0, 60))}“`);
      }
    }
    saveState(s);
  }
  return msgs;
}

// ---------------------------------------------------------------- Ansicht (Quests-Tab)
export function missionsSection(state) {
  const inc = state.missions || [];
  const out = state.missionsOut || [];
  const row = (m) => `
    <li class="pq mission ${m.status === 'new' ? 'is-new' : ''}" style="--color:${categories.find((c) => c.id === 'soziales')?.color || '#f06595'}">
      <span class="q-icon" aria-hidden="true">📨</span>
      <span class="pq-txt">
        <strong>Mission von ${esc(cap(m.from))}</strong>
        <span>${esc(m.text)}</span>
        <em>${m.reward ? `🪙 ${m.reward} von ${esc(cap(m.from))} · ` : ''}+${MISSION_POINTS} P</em>
        <span class="mission-btns">${
          m.status === 'new'
            ? `<button class="set-btn" data-action="mission-accept" data-mid="${esc(m.id)}">Annehmen</button><button class="set-btn is-quiet" data-action="mission-decline" data-mid="${esc(m.id)}">Ablehnen</button>`
            : `<button class="set-btn is-quiet" data-action="mission-giveup" data-mid="${esc(m.id)}">Aufgeben</button>`
        }</span>
      </span>
      ${m.status === 'active' ? `<button class="pq-done" data-action="mission-done" data-mid="${esc(m.id)}">✓<span>${m.reward ? `${m.reward} 🪙` : `+${MISSION_POINTS}`}</span></button>` : ''}
    </li>`;
  const outRow = (m) => `
    <li class="mission-out">
      <span>📤 <strong>${esc(cap(m.to))}</strong>: ${esc(m.text)}${m.reward ? ` · ${m.reward} 🪙` : ''}</span>
      <button class="link-btn" data-action="mission-withdraw" data-mid="${esc(m.id)}">zurückziehen</button>
    </li>`;
  return `
    <h2 class="section-title section-gap">📨 Missionen</h2>
    <p class="pq-hint">Aufgaben von deinen Freunden – oder schick selbst eine los. Die Belohnung zahlt, wer sie verschickt.</p>
    ${inc.length ? `<ul class="pqs">${inc.map(row).join('')}</ul>` : ''}
    ${out.length ? `<ul class="mission-outs">${out.map(outRow).join('')}</ul>` : ''}
    <button class="set-btn mission-new" data-action="mission-new">📨 Mission verschicken</button>`;
}

// ---------------------------------------------------------------- Klicks
// Gibt { award?, toast?, dialog? } zurück; null = nicht zuständig
export async function missionAction(btn) {
  const a = btn.dataset.action;
  if (!a.startsWith('mission-')) return null;
  if (a === 'mission-new') return { dialog: 'mission' };
  const mid = btn.dataset.mid;
  const s = loadState();
  if (a === 'mission-withdraw') {
    const out = (s.missionsOut || []).find((m) => m.id === mid);
    if (!out || !confirm(`Mission an ${cap(out.to)} zurückziehen?`)) return {};
    const g = inbox.gifts.find((x) => !x.incoming && x.kind === 'mission' && x.mid === mid);
    if (!g || !(await takeGift(g.id).catch(() => false))) {
      return { toast: `${esc(cap(out.to))} hat die Mission schon bekommen – zurückziehen geht nicht mehr. Sie kann sie aber ablehnen.` };
    }
    const s2 = loadState();
    s2.missionsOut = (s2.missionsOut || []).filter((m) => m.id !== mid);
    s2.tokens = (s2.tokens || 0) + out.reward;
    saveState(s2);
    return { toast: `Zurückgezogen${out.reward ? ` – ${out.reward} 🪙 sind wieder bei dir` : ''}.` };
  }
  const m = (s.missions || []).find((x) => x.id === mid);
  if (!m) return {};
  const fromName = s.name.trim();
  if (a === 'mission-accept') {
    m.status = 'active';
    saveState(s);
    return { toast: `Mission angenommen! 💪 ${esc(cap(m.from))} freut sich.` };
  }
  if (a === 'mission-decline' || a === 'mission-giveup') {
    if (!confirm(a === 'mission-decline' ? 'Mission ablehnen? Die Tokens gehen zurück.' : 'Mission aufgeben? Die Tokens gehen zurück.')) return {};
    try {
      await sendGift(m.fromId, { kind: 'mission-back', mid, reason: a === 'mission-decline' ? 'declined' : 'giveup', fromName });
    } catch {
      return { toast: 'Ich komm gerade nicht durch – bist du online? 📶' };
    }
    const s2 = loadState();
    s2.missions = (s2.missions || []).filter((x) => x.id !== mid);
    saveState(s2);
    return { toast: a === 'mission-decline' ? 'Abgelehnt – völlig okay 💛' : 'Aufgegeben – passiert. Nächste Mission wird’s 💪' };
  }
  if (a === 'mission-done') {
    if (!confirm(`Mission von ${cap(m.from)} wirklich erledigt?`)) return {};
    sendGift(m.fromId, { kind: 'mission-done', mid, fromName }).catch(() => {});
    s.missions = s.missions.filter((x) => x.id !== mid);
    s.tokens = (s.tokens || 0) + m.reward; // Belohnung vom Absender (außerhalb vom Tages-Limit)
    s.missionCount = (s.missionCount || 0) + 1;
    return {
      state: s,
      award: { task: 'mission', cat: 'soziales', variant: 0, label: `📨 Mission von ${cap(m.from)}${m.reward ? ` (+${m.reward} 🪙)` : ''}`, points: MISSION_POINTS },
      confetti: true,
    };
  }
  return {};
}
