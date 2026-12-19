// Kapseln verschenken & tauschen + Postfach (Geschenke, Angebote, Reaktionen)
//
// Ablauf (alles verschlüsselt über die Tabelle "gifts"):
//   Verschenken: Kapsel geht sofort aus der eigenen Sammlung → Empfänger holt sie ab.
//   Tauschen:    Angebotene Kapsel wird "geparkt" (aus der Sammlung genommen).
//                Annehmen → beide bekommen ihre Kapsel. Ablehnen/Zurückziehen → Kapsel kommt zurück.
//   Wer eine Zeile zuerst löscht, "gewinnt" – so kann nichts doppelt eingelöst werden.
import { loadState, saveState } from './store.js';
import { cache, refresh, inbox, pollInbox, sendGift, takeGift, hasPass } from './cloud.js';
import { capsuleItems, capCell, capCellPx, capsuleMini, rarityText, MACHINES, isOpen } from './capsules.js';
import { presetAvatar } from './profiles.js';
import { esc } from './util.js';
import { receiveKora } from './admin.js';
import { isFromAdmin } from './account.js';
import { receiveRelay } from './relay.js';
import { receiveShopGift } from './shop.js';
import { receiveMissions } from './missions.js';
import { recordFeet } from './achievements.js';

const ID = /^[a-f0-9]{10}$/;
let flow = null; // { mode: 'gift' | 'trade', give, to?: { id, name }, want? }
let sending = false;

const itemOf = (id) => capsuleItems()?.find((i) => i.id === id);
// Titel: aus dem Automaten, sonst der (verschlüsselt) mitgeschickte, sonst neutral
const titleOf = (id, fallback) => esc(itemOf(id)?.title || (typeof fallback === 'string' && fallback.slice(0, 80)) || 'eine Kapsel');
const q = (id, fallback) => `„${titleOf(id, fallback)}“`;

function addCapsule(state, id, n = 1) {
  if (!ID.test(id)) return;
  if (!state.capsules || typeof state.capsules !== 'object') state.capsules = {};
  state.capsules[id] = Math.max(0, (state.capsules[id] || 0) + n);
  if (!state.capsules[id]) delete state.capsules[id];
}

function avatar(m, size = 40) {
  const src = m.avatar || (m.avatarOff ? null : presetAvatar(m.name));
  const ok = src && (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) || src.startsWith(import.meta.env.BASE_URL));
  return ok
    ? `<img class="avatar" src="${src}" alt="" style="--size:${size}px" />`
    : `<span class="avatar avatar-letter" style="--size:${size}px">${esc((m.name || '?').slice(0, 1).toUpperCase())}</span>`;
}

// ---------- Ablauf: Verschenken / Tauschen ----------

export const flowActive = () => Boolean(flow);

export function tradeButtons(id, owned) {
  if (!hasPass() || !owned) return '';
  return `
    <div class="trade-btns">
      <button class="set-btn is-quiet" data-action="trade-start" data-mode="gift" data-capsule="${id}">🎁 Verschenken</button>
      <button class="set-btn is-quiet" data-action="trade-start" data-mode="trade" data-capsule="${id}">🔁 Tauschen</button>
    </div>`;
}

export function tradePanel(state) {
  if (!flow) return '';
  const give = itemOf(flow.give);
  if (!give) return '';
  const head = `
    <div class="trade-head">
      <button class="trade-x" data-action="trade-cancel" aria-label="Abbrechen">×</button>
      <strong>${flow.mode === 'gift' ? '🎁 Verschenken' : '🔁 Tauschen'}</strong>
    </div>
    <div class="trade-give">${capCell(give, { [give.id]: 1 }, 'noop')}<span>Du gibst: <strong>${esc(give.title)}</strong></span></div>`;

  // Schritt 1: an wen?
  if (!flow.to) {
    if (!cache.members) {
      if (!cache.loading) refresh().then(() => document.dispatchEvent(new Event('kora-render')));
      return `<section class="trade-panel">${head}<p class="sb-empty">Lade Freunde …</p></section>`;
    }
    // Wer die Kapsel schon hat, wird abgegraut (und kommt nach hinten)
    const hasIt = (m) => Math.max(0, Math.min(999, Math.floor(Number(m?.owned?.[flow.give]) || 0)));
    const others = cache.members.filter((m) => !m.me).sort((a, b) => (hasIt(a) ? 1 : 0) - (hasIt(b) ? 1 : 0));
    return `
      <section class="trade-panel">${head}
        <h3>An wen?</h3>
        ${
          others.length
            ? `<div class="trade-people">${others
                .map(
                  (m) =>
                    `<button class="trade-person${hasIt(m) ? ' is-have' : ''}" data-action="trade-to" data-uid="${esc(m.id)}" data-name="${esc(m.name)}">${avatar(m, 48)}<span>${esc(m.name)}</span>${
                      hasIt(m) ? `<small class="trade-has">hat’s schon${hasIt(m) > 1 ? ` (×${hasIt(m)})` : ''}</small>` : ''
                    }</button>`
                )
                .join('')}</div>${others.some(hasIt) ? '<p class="cap-odds">Abgegraut = hat diese Kapsel schon</p>' : ''}`
            : '<p class="sb-empty">Noch niemand sonst im Scoreboard – die anderen müssen die App einmal öffnen.</p>'
        }
      </section>`;
  }

  // Schritt 2 (nur Tauschen): was willst du dafür?
  if (flow.mode === 'trade' && !flow.want) {
    const m = cache.members?.find((x) => x.id === flow.to.id);
    const theirs = m?.owned && typeof m.owned === 'object' ? m.owned : {};
    const mine = state.capsules || {};
    const n = (id) => Math.max(0, Math.min(999, Math.floor(Number(theirs[id]) || 0)));
    const list = (capsuleItems() || []).filter((i) => isOpen(i.m) && n(i.id) > 0 && i.id !== flow.give);
    // Oben die, die die Person am öftesten hat (dreifach, doppelt, …), unten die, die du schon hast.
    // Was du noch nicht hast, siehst du nur verpixelt – mit Seltenheit und Namen.
    const pick = (i, have) =>
      have
        ? `<div class="trade-pick is-have"><div class="trade-cell">${capCell(i, { [i.id]: n(i.id) }, 'trade-want')}<span class="trade-n">×${n(i.id)}</span></div></div>`
        : `<div class="trade-pick"><div class="trade-cell">${capCellPx(i, 'trade-want')}<span class="trade-n">×${n(i.id)}</span></div><small class="trade-name is-${i.rarity || 'haeufig'}"><b>${rarityText(i)}</b>${esc(i.title)}</small></div>`;
    const grid = (items, have) => `<div class="cap-grid">${items.map((i) => pick(i, have)).join('')}</div>`;
    const fresh = list.filter((i) => !mine[i.id]);
    const counts = [...new Set(fresh.map((i) => n(i.id)))].sort((a, b) => b - a);
    const label = (c) => (c === 1 ? '1× – einmal' : c === 2 ? '2× – doppelt' : c === 3 ? '3× – dreifach' : `${c}×`);
    const have = list.filter((i) => mine[i.id]).sort((a, b) => n(b.id) - n(a.id));
    const groups = [
      ...counts.map((c) => `<h4 class="trade-group">${label(c)}</h4>${grid(fresh.filter((i) => n(i.id) === c), false)}`),
      have.length ? `<h4 class="trade-group is-have">Hast du schon</h4>${grid(have, true)}` : '',
    ].join('');
    return `
      <section class="trade-panel">${head}
        <h3>Was willst du von ${esc(flow.to.name)}?</h3>
        ${list.length ? groups : `<p class="sb-empty">${esc(flow.to.name)} hat noch keine Kapseln zum Tauschen.</p>`}
      </section>`;
  }

  // Schritt 3: bestätigen
  const last = (state.capsules?.[flow.give] || 0) <= 1;
  return `
    <section class="trade-panel">${head}
      ${flow.want ? wantRow(state, itemOf(flow.want)) : ''}
      <p>${flow.mode === 'gift' ? `An <strong>${esc(flow.to.name)}</strong> verschenken?` : `Angebot an <strong>${esc(flow.to.name)}</strong> schicken? Bis ${esc(flow.to.name)} antwortet, ist deine Kapsel geparkt.`}</p>
      ${last ? '<p class="trade-warn">Das ist deine einzige – danach ist sie aus deiner Sammlung weg.</p>' : ''}
      <button class="set-btn" data-action="trade-send" ${sending ? 'disabled' : ''}>${sending ? '…' : flow.mode === 'gift' ? '🎁 Verschenken' : '🔁 Angebot schicken'}</button>
    </section>`;
}

// „Du bekommst“ im Bestätigungsschritt – verpixelt, solange du die Kapsel nicht hast
function wantRow(state, it) {
  if (!it) return '';
  const own = state.capsules?.[it.id] > 0;
  return `<div class="trade-give">${own ? capCell(it, { [it.id]: 1 }, 'noop') : capCellPx(it)}<span>Du bekommst: <strong>${esc(it.title)}</strong><small class="trade-meta">${rarityText(it)} · ${MACHINES[it.m === 2 ? 2 : 1].name}</small></span></div>`;
}

// ---------- Postfach auf der Kapsel-Seite ----------

// Eine Seite des Tauschs: kleines Bild, Titel, wie oft du die Kapsel schon hast.
// Bilder, die du nicht hast, nur verpixelt (parked = deine eigene, gerade geparkte Kapsel → normal zeigen).
function tradeSide(state, id, fallback, label, parked = false) {
  const n = Math.max(0, Number(state.capsules?.[id]) || 0);
  const it = itemOf(id);
  return `<span class="trade-side">
      ${capsuleMini(id, !parked && !n)}
      <span class="trade-side-t"><small>${label}${it ? ` · ${rarityText(it)}` : ''}</small><strong>${titleOf(id, fallback)}</strong><em class="${n ? '' : 'is-new'}">${n ? `Hast du ×${n}` : parked ? 'Geparkt bis zur Antwort' : 'Hast du noch nicht ✨'}</em></span>
    </span>`;
}
function tradePair(state, g, incoming) {
  return `<div class="trade-pair">
      ${tradeSide(state, g.give, g.giveTitle, incoming ? 'Du bekommst' : 'Du gibst', !incoming)}
      <span class="trade-arrow" aria-hidden="true">⇄</span>
      ${tradeSide(state, g.want, g.wantTitle, incoming ? 'Du gibst' : 'Du bekommst')}
    </div>`;
}

export function tradeInbox(state) {
  const offers = inbox.gifts.filter((g) => g.kind === 'trade');
  if (!offers.length) return '';
  const rows = offers
    .map((g) =>
      g.incoming
        ? `<li class="trade-offer">
            <span><strong>${esc(g.fromName)}</strong> will mit dir tauschen:</span>
            ${tradePair(state, g, true)}
            <span class="trade-actions">
              <button class="set-btn" data-action="trade-accept" data-gift="${g.id}" ${state.capsules?.[g.want] ? '' : 'disabled'}>Annehmen</button>
              <button class="set-btn is-quiet" data-action="trade-decline" data-gift="${g.id}">Nein</button>
            </span>
            ${state.capsules?.[g.want] ? '' : '<small>Du hast diese Kapsel gerade nicht.</small>'}
          </li>`
        : `<li class="trade-offer is-out">
            <span>Wartet auf <strong>${esc(g.toName)}</strong>:</span>
            ${tradePair(state, g, false)}
            <span class="trade-actions"><button class="set-btn is-quiet" data-action="trade-withdraw" data-gift="${g.id}">Zurückziehen</button></span>
          </li>`
    )
    .join('');
  return `<h2 class="section-title section-gap">📬 Tauschangebote</h2><ul class="trade-list" data-capsule-need>${rows}</ul>`;
}

// ---------- Hinweise auf der Startseite ----------

export function homeInbox(state) {
  if (!hasPass()) return '';
  const cards = [];
  const offers = inbox.gifts.filter((g) => g.kind === 'trade' && g.incoming);
  if (offers.length) {
    cards.push(`<a class="inbox-card" href="#/kapseln">📬 <span><strong>${offers.length === 1 ? `${esc(offers[0].fromName)} will tauschen` : `${offers.length} Tauschangebote`}</strong> – schau mal in den Kapselautomaten</span></a>`);
  }
  const seen = state.reactionsSeen || '';
  const fresh = inbox.reactions.filter((r) => r.at > seen);
  if (fresh.length) {
    const names = [...new Set(fresh.map((r) => r.name))];
    const who = names.length === 1 ? esc(names[0]) : `${esc(names[0])} und ${names.length - 1} ${names.length === 2 ? 'andere' : 'andere'}`;
    const emojis = [...new Set(fresh.map((r) => r.emoji))].join('');
    cards.push(`<a class="inbox-card" href="#/freunde" data-action="reactions-seen">${emojis} <span><strong>${who}</strong> ${fresh.length === 1 ? 'hat' : 'haben'} auf dein Tagesfoto reagiert</span></a>`);
  }
  return cards.join('');
}

// Postfach abrufen, Geschenke & Rücksendungen automatisch einlösen
export async function syncInbox(render, showToast, force = false) {
  const changed = await pollInbox(force);
  if (!changed) return;
  const msgs = [];
  // 🦶-Reaktionen für den Erfolg „Toe Sucker“ merken
  {
    const s = loadState();
    if (recordFeet(s, inbox.reactions)) saveState(s);
  }
  // Stimmungs-Überraschung (z. B. stoned Kora für eine Weile) – höchstens 3 Stunden
  for (const g of inbox.gifts.filter((x) => x.incoming && x.kind === 'mood')) {
    if (!(await takeGift(g.id).catch(() => false))) continue;
    const s = loadState();
    const until = Math.min(Number(g.until) || 0, Date.now() + 3 * 3600e3);
    if (g.mood === 'stoned' && until > Date.now()) {
      s.stonedUntil = until;
      saveState(s);
      msgs.push('<strong>🌿 Psst …</strong> ich bin grad ein bisschen … entspannt 😮‍💨');
    }
  }
  // Nachrichten & Geschenke „von Kora“ (Admin-Seite)
  for (const g of inbox.gifts.filter((x) => x.incoming && x.kind === 'kora')) {
    const real = await isFromAdmin(g.sender).catch(() => null);
    // offline → später prüfen · Absender (noch) unbekannt → liegen lassen, nicht wegwerfen
    // (Jesses Handy kann nach einer neuen Anmeldung kurz eine neue ID haben)
    if (!real) continue;
    if (!(await takeGift(g.id).catch(() => false))) continue;
    if (receiveKora(g)) msgs.push('<strong>💌 Kora hat dir was auszurichten!</strong> Schau mal auf die Startseite.');
  }
  // Nachrichten von Freunden, die Kora überbringt (relay.js)
  for (const g of inbox.gifts.filter((x) => x.incoming && x.kind === 'relay')) {
    if (!(await takeGift(g.id).catch(() => false))) continue;
    const from = receiveRelay(g);
    if (from) msgs.push(`<strong>💌 Post von ${esc(from)}!</strong> Kora hat sie dir auf die Startseite gelegt.`);
  }
  // Shop-Geschenke (Farbschema, Hintergrund, Kreis, Abzeichen, Icon)
  for (const g of inbox.gifts.filter((x) => x.incoming && x.kind === 'shopgift')) {
    if (!(await takeGift(g.id).catch(() => false))) continue;
    const from = receiveShopGift(g);
    if (from) msgs.push(`<strong>🎁 ${esc(from)} hat dir was geschenkt!</strong> Kora hat’s auf die Startseite gelegt.`);
  }
  const arrivals = inbox.gifts.filter((g) => g.incoming && (g.kind === 'gift' || g.kind === 'return'));
  for (const g of arrivals) {
    if (!ID.test(g.give)) continue;
    if (!(await takeGift(g.id).catch(() => false))) continue;
    const state = loadState();
    addCapsule(state, g.give);
    saveState(state);
    const t = q(g.give, g.giveTitle);
    if (g.kind === 'gift') msgs.push(`<strong>🎁 ${esc(g.fromName)}</strong> hat dir ${t} geschenkt!`);
    else if (g.reason === 'trade') msgs.push(`<strong>🔁 Tausch geklappt!</strong> ${t} ist jetzt bei dir.`);
    else msgs.push(`${esc(g.fromName)} hat abgelehnt – ${t} ist zurück bei dir.`);
  }
  // 📨 Missionen (missions.js)
  msgs.push(...(await receiveMissions().catch(() => [])));
  if (msgs.length) showToast(msgs.join('<br />'), { mood: 'love' });
  render();
}

// ---------- Klicks ----------

export async function tradeAction(btn, { render, showToast }) {
  const a = btn.dataset.action;
  if (a === 'reactions-seen') {
    const s = loadState();
    s.reactionsSeen = inbox.reactions[0]?.at || new Date().toISOString();
    saveState(s);
    return false; // Link trotzdem folgen
  }
  if (!a.startsWith('trade-')) return false;
  const state = loadState();
  switch (a) {
    case 'trade-start':
      flow = { mode: btn.dataset.mode === 'trade' ? 'trade' : 'gift', give: btn.dataset.capsule };
      break;
    case 'trade-cancel':
      flow = null;
      break;
    case 'trade-to':
      if (flow) flow.to = { id: btn.dataset.uid, name: btn.dataset.name };
      break;
    case 'trade-want':
      if (flow) flow.want = btn.dataset.capsule;
      break;
    case 'trade-send': {
      if (!flow?.to || sending || !(state.capsules?.[flow.give] > 0)) break;
      sending = true;
      render();
      const payload = { kind: flow.mode, give: flow.give, giveTitle: itemOf(flow.give)?.title, fromName: state.name.trim(), toName: flow.to.name };
      if (flow.mode === 'trade') Object.assign(payload, { want: flow.want, wantTitle: itemOf(flow.want)?.title });
      try {
        await sendGift(flow.to.id, payload);
        const s = loadState();
        addCapsule(s, flow.give, -1); // verschenkt bzw. geparkt
        saveState(s);
        showToast(flow.mode === 'gift' ? `<strong>🎁 Unterwegs!</strong> ${esc(flow.to.name)} bekommt sie beim nächsten Öffnen.` : `<strong>🔁 Angebot verschickt</strong> – mal sehen, was ${esc(flow.to.name)} sagt.`, { mood: 'happy' });
        flow = null;
        syncInbox(render, showToast, true);
      } catch {
        showToast('Hat nicht geklappt – bist du online?', { mood: 'sad' });
      }
      sending = false;
      break;
    }
    case 'trade-accept': {
      const g = inbox.gifts.find((x) => x.id === Number(btn.dataset.gift));
      if (!g || !(state.capsules?.[g.want] > 0)) break;
      try {
        if (!(await takeGift(g.id))) {
          showToast('Das Angebot gibt es nicht mehr.', { mood: 'sad' });
          break;
        }
        const s = loadState();
        addCapsule(s, g.give, 1);
        addCapsule(s, g.want, -1);
        saveState(s);
        await sendGift(g.sender, { kind: 'return', reason: 'trade', give: g.want, giveTitle: itemOf(g.want)?.title || g.wantTitle, fromName: s.name.trim() });
        showToast(`<strong>🔁 Getauscht!</strong> ${q(g.give, g.giveTitle)} ist jetzt deins.`, { mood: 'love' });
      } catch {
        showToast('Hat nicht geklappt – bist du online?', { mood: 'sad' });
      }
      break;
    }
    case 'trade-decline':
    case 'trade-withdraw': {
      const g = inbox.gifts.find((x) => x.id === Number(btn.dataset.gift));
      if (!g) break;
      try {
        if (!(await takeGift(g.id))) break; // schon erledigt
        if (a === 'trade-withdraw') {
          const s = loadState();
          addCapsule(s, g.give, 1); // geparkte Kapsel zurück
          saveState(s);
          showToast('Angebot zurückgezogen – deine Kapsel ist wieder da.', { mood: 'wink' });
        } else {
          await sendGift(g.sender, { kind: 'return', reason: 'declined', give: g.give, giveTitle: g.giveTitle, fromName: state.name.trim() });
          showToast('Abgelehnt.', { mood: 'wink' });
        }
      } catch {
        showToast('Hat nicht geklappt – bist du online?', { mood: 'sad' });
      }
      break;
    }
  }
  render();
  return true;
}
