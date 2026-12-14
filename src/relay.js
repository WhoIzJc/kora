// 💌 Kora richtet Nachrichten aus – für alle.
// Kora antippen → „Jemandem was ausrichten“ → Person wählen → schreiben.
// Läuft über das verschlüsselte Postfach (gifts-Tabelle) mit kind: 'relay'. Anders als bei der
// Admin-Seite sagt Kora hier dazu, von wem die Nachricht kommt.
import { cache, refresh, sendGift, hasPass } from './cloud.js';
import { loadState, saveState, dayKey } from './store.js';
import { esc } from './util.js';

export const RELAY_MAX = 300;
const PER_DAY = 10; // Kora hat kleine Beine
const cap = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);

let target = null; // [{ id, name }]

const others = () => (cache.members || []).filter((m) => !m.me);
const sentToday = (s) => (s.relayLog || []).filter((l) => l.day === dayKey()).reduce((n, l) => n + (l.n || 1), 0);
const toLabel = () => (target?.length > 1 ? 'allen' : esc(cap(target?.[0]?.name)));

async function ensureMembers() {
  if (!cache.members && !cache.loading && !cache.error) await refresh();
  for (let i = 0; cache.loading && i < 40; i++) await new Promise((r) => setTimeout(r, 250));
}

// Antworten auf eine Nachricht: Empfänger direkt festlegen (nach Name – falls die Person ein neues Handy hat)
export function setRelayTarget(name, fallbackId) {
  const m = (cache.members || []).find((x) => x.name.toLowerCase() === String(name).toLowerCase());
  target = [{ id: m?.id || fallbackId, name }];
}

export const RELAY_DIALOGS = {
  // Kora stellt die Funktion einmal vor
  relayIntro: {
    mood: 'starry',
    text: 'Neu bei mir: Ich bin jetzt auch <strong>Postbote</strong>! 💌 Tipp mich an, wähl „Jemandem was ausrichten“, such dir eine Person aus und schreib los. Ich hüpf dann rüber und sag Bescheid, dass es von dir kommt.',
    options: [
      { label: 'Wann kommt’s an?', next: 'relayIntro2' },
      { label: '💌 Gleich ausprobieren!', set: (s) => { s.relayIntro = true; }, next: 'relay' },
      { label: 'Cool, später 👋', set: (s) => { s.relayIntro = true; }, close: true },
    ],
  },
  relayIntro2: {
    mood: 'wink',
    text: 'Sobald die Person Kora das nächste Mal öffnet, steht deine Nachricht bei ihr ganz oben. Und keine Sorge: Unterwegs ist alles verschlüsselt – ich plaudere nichts aus 🤫',
    options: [
      { label: '💌 Ausprobieren!', set: (s) => { s.relayIntro = true; }, next: 'relay' },
      { label: 'Super, danke!', set: (s) => { s.relayIntro = true; }, close: true },
    ],
  },

  // Wem?
  relay: {
    wait: () => (hasPass() && !cache.members && !cache.error ? ensureMembers() : null),
    mood: (state) => (!hasPass() ? 'question' : sentToday(state) >= PER_DAY ? 'sleepy' : 'cheer'),
    text: (state) => {
      if (!hasPass()) return 'Dafür musst du erst in der Freundesgruppe sein: Im Tab <strong>🏆 Freunde</strong> das Gruppen-Passwort eingeben – dann weiß ich, wer alles da ist.';
      if (sentToday(state) >= PER_DAY) return `Puh, ich hab heute schon ${PER_DAY} Nachrichten verteilt – meine kleinen Beine! 🦘 Morgen wieder, okay?`;
      if (!cache.members) return cache.error ? 'Hmm, ich komm gerade nicht zu den anderen durch – bist du online? 📶' : 'Moment, ich schau kurz, wer alles da ist … 👀';
      if (!others().length) return 'Hmm, außer dir ist noch niemand in der Gruppe 🥲';
      return 'Wem soll ich was ausrichten? 💌';
    },
    options: (state) => {
      if (!hasPass()) return [{ label: '🏆 Zu den Freunden', go: '#/freunde' }, { label: 'Zurück', next: 'menu' }];
      if (sentToday(state) >= PER_DAY) return [{ label: 'Okay 💛', close: true }];
      if (!cache.members) {
        return cache.error
          ? [{ label: '🔄 Nochmal versuchen', set: () => { cache.error = ''; }, next: 'relay' }, { label: 'Zurück', next: 'menu' }]
          : [{ label: 'Zurück', next: 'menu' }];
      }
      const list = others()
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, 'de'))
        .map((m) => ({ label: esc(cap(m.name)), set: () => { target = [{ id: m.id, name: m.name }]; }, next: 'relayWrite' }));
      return [
        ...list,
        ...(list.length > 1 ? [{ label: '👥 Allen', set: () => { target = others().map((m) => ({ id: m.id, name: m.name })); }, next: 'relayWrite' }] : []),
        { label: 'Zurück', next: 'menu' },
      ];
    },
  },

  // Was?
  relayWrite: {
    mood: 'love',
    text: () =>
      target?.length
        ? `Was soll ich ${toLabel()} ausrichten?
          <textarea class="dlg-input" data-dlg-input maxlength="${RELAY_MAX}" rows="3" placeholder="z. B. Ich denk an dich – viel Glück morgen! 🍀"></textarea>
          <small class="dlg-hint">Ich sag dazu, dass es von dir kommt 😉</small>`
        : 'Hoppla, ich hab vergessen, an wen … 🙈',
    options: () =>
      target?.length
        ? [
            { label: '💌 Ausrichten!', run: sendRelay },
            { label: 'Andere Person', next: 'relay' },
          ]
        : [{ label: 'Nochmal', next: 'relay' }],
  },
  relaySent: {
    mood: 'jump',
    text: () => `Mach ich! 🦘💨 Ich sag ${toLabel()} Bescheid, sobald ${target?.length > 1 ? 'sie' : 'die Person'} mich das nächste Mal öffnet.`,
    options: [
      { label: '💌 Noch eine', next: 'relay' },
      { label: 'Danke, Kora! 💛', close: true },
    ],
  },
  relayFail: {
    mood: 'sad',
    text: 'Oh nein, ich bin nicht durchgekommen 😢 Bist du online? Versuch’s gleich nochmal.',
    options: [
      { label: 'Nochmal', next: 'relayWrite' },
      { label: 'Später', close: true },
    ],
  },
};

// Abschicken – gibt den nächsten Dialog-Schritt zurück (null = leer, bleib hier)
async function sendRelay(text) {
  const msg = String(text || '').trim().slice(0, RELAY_MAX);
  if (!msg || !target?.length) return null;
  const s = loadState();
  const fromName = s.name.trim();
  let ok = 0;
  for (const p of target) {
    try {
      await sendGift(p.id, { kind: 'relay', text: msg, fromName });
      ok++;
    } catch {
      /* unten gezählt */
    }
  }
  if (!ok) return 'relayFail';
  const s2 = loadState();
  s2.relaySent = (s2.relaySent || 0) + ok;
  s2.relayLog = [{ day: dayKey(), n: ok }, ...(s2.relayLog || []).filter((l) => l.day === dayKey())].slice(0, 30);
  saveState(s2);
  return 'relaySent';
}

// ---------- Empfänger ----------
export function receiveRelay(g) {
  const text = String(g.text || '').trim().slice(0, RELAY_MAX);
  if (!text) return null;
  const from = String(cache.nameOf?.get(g.sender) || g.fromName || '').slice(0, 20) || 'jemand';
  const s = loadState();
  s.koraNotes = [...(s.koraNotes || []), { id: String(g.id), text, points: 0, cat: null, from, fromId: g.sender, at: Date.now() }];
  saveState(s);
  return from;
}
