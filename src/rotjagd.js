// 🔴 Rot-Jagd (Event nach der Zeitkapsel): Finde die drei kuriosesten roten Sachen und fotografiere sie.
// – Jagen: 2.–11. Januar 2027 (10 Tage). Die anderen sehen deine Fotos erst beim Abstimmen.
// – Abstimmen: 12.–14. Januar – eine Stimme, nicht für dich selbst.
// – Ergebnis ab 15. Januar: Platz 1/2/3 holen sich Tokens ab.
// state.rot = { n (Fotos), cloud, paid (bezahlte Fotos), vote (Name), voted, prize }
// Bilder: IndexedDB 'rot2027:0..2', Bildunterschriften in state.rot.caps
import { savePhoto, loadPhoto, deletePhoto } from './photos.js';
import { vaultPut, vaultAll, hasPass } from './cloud.js';
import { loadState, saveState } from './store.js';
import { today, daysBetween } from './detox.js';
import { esc } from './util.js';
import { presetAvatar } from './profiles.js';
import { imgFromFile, imgSrc, openVaultSheet, updateVaultSheet, closeVaultSheet } from './vault-ui.js';

const START = '2027-01-02';
const END = '2027-01-11';
const VOTE_END = '2027-01-14';
const SHOW_UNTIL = '2027-01-31';
const KIND = 'rot2027';
const VKIND = 'rot2027v';
export const ROT_PHOTO_POINTS = 15; // pro Foto (bis 3)
export const ROT_VOTE_POINTS = 10;
export const ROT_PRIZES = [150, 80, 40]; // 🪙 für Platz 1–3
const key = (i) => `rot2027:${i}`;
const cap = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
const low = (s) => String(s || '').trim().toLowerCase();

export function rotPhase() {
  const t = today();
  if (t < '2027-01-01') return null;
  if (t < START) return 'soon';
  if (t <= END) return 'hunt';
  if (t <= VOTE_END) return 'vote';
  if (t <= SHOW_UNTIL) return 'result';
  return null;
}

let imgs = [null, null, null];
let loaded = false;
let busy = false;
let pending = 0; // Bilder, die gerade noch verkleinert werden

async function loadImgs() {
  if (loaded) return;
  imgs = (await Promise.all([0, 1, 2].map((i) => loadPhoto(key(i)).catch(() => null)))).map((x) => (typeof x === 'string' ? x : null));
  loaded = true;
}

// ---------------------------------------------------------------- Startseite
export function rotCard(state) {
  const p = rotPhase();
  if (!p) return '';
  const r = state.rot || {};
  const t = today();
  const sub = {
    soon: 'Morgen geht’s los: Finde die drei kuriosesten roten Sachen 🔍',
    hunt: `${r.n || 0}/3 Fotos · noch ${daysBetween(t, END) + 1} ${daysBetween(t, END) === 0 ? 'Tag – heute letzter Tag!' : 'Tage'}`,
    vote: r.voted ? 'Du hast abgestimmt ✅ Ergebnis am 15. Januar' : `Abstimmen! Wer hat die lustigsten roten Sachen? · bis ${VOTE_END.slice(8)}.01.`,
    result: r.prizeSeen ? 'Das Ergebnis steht fest 🏆' : 'Das Ergebnis ist da! 🏆 Antippen',
  }[p];
  return `
    <button class="cap30-card is-rot" data-action="rot-open">
      <span class="cap30-icon">🔴</span>
      <span><strong>${p === 'vote' ? '🗳️ ' : p === 'result' ? '🏆 ' : ''}Rot-Jagd</strong><small>${sub}</small></span>
      <span class="recap-card-go">›</span>
    </button>`;
}

// ---------------------------------------------------------------- Jagen
function huntHtml(state, msg = '') {
  const r = state.rot || {};
  const caps = r.caps || [];
  const slots = [0, 1, 2]
    .map((i) =>
      imgs[i]
        ? `<div class="rot-item"><div class="cap30-slot has-img"><img src="${imgSrc(imgs[i])}" alt="" /><button class="cap30-x" data-v="rm" data-i="${i}" aria-label="Foto entfernen">×</button></div>
             <input class="rot-cap" data-rot-cap="${i}" maxlength="60" placeholder="Was ist das?" value="${esc(caps[i] || '')}" /></div>`
        : `<div class="rot-item"><label class="cap30-slot"><span>📷<small>Rot Nr. ${i + 1}</small></span><input type="file" accept="image/*" data-rot-img="${i}" hidden /></label></div>`,
    )
    .join('');
  return `
    <button class="wn-x" data-v="close" aria-label="Schließen">×</button>
    <div class="cap30-hero">🔴</div>
    <h2>Rot-Jagd</h2>
    <p class="wn-sub">Finde die <strong>drei kuriosesten roten Sachen</strong> und fotografier sie. Nicht die schönsten – die seltsamsten. Bis 11. Januar, dann stimmen alle ab, wer die lustigsten hat. Die anderen sehen deine Fotos erst beim Abstimmen 🤫</p>
    <div class="rot-items">${slots}</div>
    ${msg ? `<p class="cap30-msg">${msg}</p>` : ''}
    ${!hasPass() ? '<p class="cap30-cloud">⚠️ Mitmachen geht nur in der Freundesgruppe (Tab 🏆 Freunde).</p>' : r.cloud === 'missing' ? '<p class="cap30-cloud">⚠️ Auf dem Server fehlt noch Update 6 (Jesse). Deine Fotos sind erst mal nur auf dem Handy.</p>' : ''}
    <button class="set-btn cap30-save" data-v="save"${busy ? ' disabled' : ''}>${busy ? 'Wird hochgeladen …' : '🔴 Einreichen'}</button>
    <p class="cap30-cloud">+${ROT_PHOTO_POINTS} P pro Foto · Platz 1–3 gewinnen ${ROT_PRIZES.join(' / ')} 🪙</p>`;
}

// ---------------------------------------------------------------- Abstimmen & Ergebnis
async function entries() {
  return (await vaultAll(KIND)).filter((e) => (e.items || []).some((x) => x?.img));
}
function entryHtml(e, extra = '') {
  const av = presetAvatar(e.name);
  return `
    <article class="cap30-entry rot-entry">
      <header>${av ? `<img class="avatar" src="${av}" alt="" style="--size:36px" />` : '<span class="cap30-av">🔴</span>'}<strong>${esc(cap(e.name))}</strong>${extra}</header>
      <div class="rot-pics">${(e.items || [])
        .filter((x) => x?.img)
        .map((x) => `<figure><img src="${imgSrc(x.img)}" alt="" />${x.cap ? `<figcaption>${esc(x.cap)}</figcaption>` : ''}</figure>`)
        .join('')}</div>
    </article>`;
}

async function voteHtml(state) {
  let list;
  try {
    list = await entries();
  } catch {
    return '<button class="wn-x" data-v="close">×</button><h2>🗳️ Rot-Jagd</h2><p class="wn-sub">Ich komm gerade nicht durch – bist du online? 📶</p>';
  }
  const me = low(state.name);
  const voted = state.rot?.vote;
  const cards = list
    .sort((a, b) => String(a.name).localeCompare(String(b.name), 'de'))
    .map((e) =>
      entryHtml(
        e,
        low(e.name) === me
          ? '<small>Das bist du</small>'
          : `<button class="set-btn ${low(voted) === low(e.name) ? '' : 'is-quiet'} rot-vote" data-v="vote" data-name="${esc(e.name)}">${low(voted) === low(e.name) ? '✅ Deine Stimme' : '🗳️ Stimme geben'}</button>`,
      ),
    )
    .join('');
  return `
    <button class="wn-x" data-v="close" aria-label="Schließen">×</button>
    <div class="cap30-hero">🗳️</div>
    <h2>Wer hat die lustigsten roten Sachen?</h2>
    <p class="wn-sub">Eine Stimme, nicht für dich selbst. Ändern geht bis zum 14. Januar. Ergebnis am 15.</p>
    ${cards || '<p class="wn-sub">Niemand hat mitgemacht 🥲</p>'}`;
}

async function tally() {
  const [list, votes] = await Promise.all([entries(), vaultAll(VKIND)]);
  const n = new Map(list.map((e) => [low(e.name), 0]));
  for (const v of votes) if (n.has(low(v.vote)) && low(v.vote) !== low(v.name)) n.set(low(v.vote), n.get(low(v.vote)) + 1);
  const ranked = list.map((e) => ({ ...e, votes: n.get(low(e.name)) || 0 })).sort((a, b) => b.votes - a.votes);
  // Platz (gleiche Stimmen = gleicher Platz)
  ranked.forEach((e, i) => (e.place = i && e.votes === ranked[i - 1].votes ? ranked[i - 1].place : i + 1));
  return ranked;
}

async function resultHtml(state, ranked) {
  const medal = ['🥇', '🥈', '🥉'];
  const cards = ranked.map((e) => entryHtml(e, `<small>${medal[e.place - 1] || `#${e.place}`} · ${e.votes} ${e.votes === 1 ? 'Stimme' : 'Stimmen'}</small>`)).join('');
  const mine = ranked.find((e) => low(e.name) === low(state.name));
  const prize = mine && mine.votes > 0 ? ROT_PRIZES[mine.place - 1] || 0 : 0;
  return `
    <button class="wn-x" data-v="close" aria-label="Schließen">×</button>
    <div class="cap30-hero">🏆</div>
    <h2>Rot-Jagd: Ergebnis</h2>
    ${prize && !state.rot?.prize ? `<button class="set-btn wn-go" data-v="prize">🎁 ${prize} 🪙 für Platz ${mine.place} abholen</button>` : prize ? `<p class="wn-sub">Du hast Platz ${mine.place} gemacht – ${prize} 🪙 abgeholt ✅</p>` : ''}
    ${cards || '<p class="wn-sub">Niemand hat mitgemacht 🥲</p>'}`;
}

// ---------------------------------------------------------------- Öffnen
export async function openRot({ render, award }) {
  const p = rotPhase();
  const s0 = loadState();
  if (p === 'soon') {
    return openVaultSheet(`<button class="wn-x" data-v="close">×</button><div class="cap30-hero">🔴</div><h2>Rot-Jagd</h2>
      <p class="wn-sub">Ab <strong>2. Januar</strong>: Finde die drei kuriosesten roten Sachen und fotografier sie. 10 Tage Zeit, dann stimmen alle ab. Platz 1–3 gewinnen ${ROT_PRIZES.join(' / ')} 🪙. Augen auf! 👀</p>
      <button class="set-btn wn-go" data-v="close">Bin dabei 🔴</button>`);
  }
  if (p === 'vote') {
    openVaultSheet('<div class="cap30-hero">🗳️</div><h2>Lade die Fotos …</h2>', {
      onClick: async (v, b) => {
        if (v !== 'vote') return;
        const name = b.dataset.name;
        const s = loadState();
        const first = !s.rot?.voted;
        const res = await vaultPut(VKIND, { name: s.name.trim(), vote: name }).catch(() => false);
        if (res !== true) return alert('Ging gerade nicht – bist du online? 📶');
        s.rot = { ...(s.rot || {}), vote: name, voted: true };
        if (first) award(s, { task: 'rot-vote', cat: 'soziales', variant: 0, label: '🗳️ Bei der Rot-Jagd abgestimmt', points: ROT_VOTE_POINTS });
        else saveState(s);
        updateVaultSheet(await voteHtml(loadState()));
      },
    });
    updateVaultSheet(await voteHtml(s0));
    return;
  }
  if (p === 'result') {
    openVaultSheet('<div class="cap30-hero">🏆</div><h2>Zähle die Stimmen …</h2>', {
      onClick: async (v) => {
        if (v !== 'prize') return;
        const ranked = await tally().catch(() => null);
        const s = loadState();
        const mine = ranked?.find((e) => low(e.name) === low(s.name));
        const prize = mine && mine.votes > 0 ? ROT_PRIZES[mine.place - 1] || 0 : 0;
        if (!prize || s.rot?.prize) return;
        s.rot = { ...(s.rot || {}), prize };
        s.tokens = (s.tokens || 0) + prize;
        saveState(s);
        updateVaultSheet(await resultHtml(s, ranked));
        render();
      },
    });
    let ranked;
    try {
      ranked = await tally();
    } catch {
      return updateVaultSheet('<button class="wn-x" data-v="close">×</button><h2>🏆 Rot-Jagd</h2><p class="wn-sub">Ich komm gerade nicht durch – bist du online? 📶</p>');
    }
    const s = loadState();
    if (!s.rot?.prizeSeen) {
      s.rot = { ...(s.rot || {}), prizeSeen: true };
      saveState(s);
    }
    updateVaultSheet(await resultHtml(s, ranked));
    render();
    return;
  }
  if (p !== 'hunt') return;
  await loadImgs();
  const redraw = (msg) => updateVaultSheet(huntHtml(loadState(), msg));
  const readCaps = () => [0, 1, 2].map((i) => (document.querySelector(`[data-rot-cap="${i}"]`)?.value || '').trim().slice(0, 60));
  openVaultSheet(huntHtml(s0), {
    onChange: async (input) => {
      if (input.dataset.rotCap != null) {
        const s = loadState();
        s.rot = { ...(s.rot || {}), caps: readCaps() };
        saveState(s);
        return;
      }
      const i = Number(input.dataset.rotImg);
      const file = input.files?.[0];
      if (!file || !(i >= 0 && i < 3)) return;
      pending++;
      try {
        imgs[i] = await imgFromFile(file);
        await savePhoto(key(i), imgs[i]);
        redraw('Foto drin! Unten auf „Einreichen“ tippen, damit es zählt.');
      } catch {
        redraw('Das Foto ging nicht 😕');
      } finally {
        pending--;
      }
    },
    onClick: async (v, b) => {
      if (v === 'rm') {
        const i = Number(b.dataset.i);
        imgs[i] = null;
        await deletePhoto(key(i)).catch(() => {});
        return redraw();
      }
      if (v !== 'save' || busy || rotPhase() !== 'hunt') return;
      if (pending) return redraw('Moment, das Foto lädt noch … ⏳');
      if (!imgs.some(Boolean)) return redraw('Erst mal was Rotes finden 🔍');
      if (!hasPass()) return redraw('Erst in die Freundesgruppe (Tab 🏆 Freunde) 🙂');
      busy = true;
      const caps = readCaps();
      redraw();
      const s = loadState();
      const cloud = await vaultPut(KIND, { name: s.name.trim(), items: imgs.map((img, i) => (img ? { img, cap: caps[i] } : null)) }).catch(() => false);
      busy = false;
      const s2 = loadState();
      const n = imgs.filter(Boolean).length;
      const paid = s2.rot?.paid || 0;
      s2.rot = { ...(s2.rot || {}), n, caps, cloud };
      if (cloud === true && n > paid) {
        s2.rot.paid = n;
        closeVaultSheet();
        award(s2, { task: 'rot-jagd', cat: 'leben', variant: 0, label: `🔴 Rot-Jagd: ${n}/3 Fotos`, points: ROT_PHOTO_POINTS * (n - paid) });
        return;
      }
      saveState(s2);
      redraw(cloud === true ? '✅ Eingereicht! Du kannst bis zum 11. noch tauschen.' : cloud === 'missing' ? 'Auf dem Server fehlt noch Update 6 – gespeichert ist es auf dem Handy.' : 'Nicht durchgekommen – bist du online? 📶');
      render();
    },
  });
}
