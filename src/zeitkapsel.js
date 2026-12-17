// 📦 Zeitkapsel 2030 – alle aus der Gruppe legen eine Nachricht und bis zu drei Bilder hinein.
// – Befüllen bis 31.12.2026 (danach versiegelt, auch der Server lässt nichts mehr rein – update-6).
// – Den Text kann man bis dahin immer wieder erweitern/ändern.
// – Am 1.1.2030 öffnet sie sich automatisch für alle.
// state.capsule = { text, n (Bilder), saved (Zeit), cloud: true | false | 'missing' }
// Bilder liegen auf dem Handy in IndexedDB (Schlüssel 'cap2030:0..2') und verschlüsselt im Tresor (vault).
import { savePhoto, loadPhoto, deletePhoto } from './photos.js';
import { vaultPut, vaultAll, hasPass } from './cloud.js';
import { loadState, saveState } from './store.js';
import { today, daysBetween } from './detox.js';
import { esc } from './util.js';
import { presetAvatar } from './profiles.js';
import { imgFromFile, imgSrc, openVaultSheet, updateVaultSheet, closeVaultSheet } from './vault-ui.js';

const KIND = 'capsule2030';
const LAST = '2026-12-31';
const OPENS = '2030-01-01';
const MAX_TEXT = 4000;
const SLOTS = 3;
export const CAPSULE_POINTS = 40;
const key = (i) => `cap2030:${i}`;
const cap = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);

const phase = () => {
  const t = today();
  if (t <= LAST) return 'fill';
  if (t >= OPENS) return 'open';
  return 'sealed';
};

let imgs = [null, null, null]; // Base64 (aus IndexedDB oder Tresor)
let loaded = false;
let busy = false;
let pending = 0; // Bilder, die gerade noch verkleinert werden

async function loadImgs() {
  if (loaded) return;
  imgs = await Promise.all([0, 1, 2].map((i) => loadPhoto(key(i)).catch(() => null)));
  imgs = imgs.map((x) => (typeof x === 'string' ? x : null));
  // Auf einem anderen Gerät befüllt? → aus dem Tresor holen
  if (!imgs.some(Boolean) && hasPass()) {
    try {
      const s = loadState();
      const mine = (await vaultAll(KIND)).find((e) => String(e.name).toLowerCase() === s.name.trim().toLowerCase());
      if (mine) {
        imgs = [0, 1, 2].map((i) => mine.imgs?.[i] || null);
        await Promise.all(imgs.map((b, i) => (b ? savePhoto(key(i), b) : null)));
        if (!s.capsule?.text && mine.text) {
          s.capsule = { ...(s.capsule || {}), text: mine.text, n: imgs.filter(Boolean).length, cloud: true };
          saveState(s);
        }
      }
    } catch {
      /* offline */
    }
  }
  loaded = true;
}

// ---------------------------------------------------------------- Startseite
export function capsuleCard(state) {
  const p = phase();
  const c = state.capsule || {};
  if (p === 'fill') {
    const left = daysBetween(today(), LAST);
    const filled = (c.text || '').trim() || c.n;
    return `
      <button class="cap30-card is-fill" data-action="cap30-open">
        <span class="cap30-icon">📦</span>
        <span><strong>Zeitkapsel 2030</strong><small>${filled ? `Deine Nachricht liegt drin${c.n ? ` · ${c.n}/3 Bilder` : ''} – du kannst noch ergänzen` : 'Schreib deinem Ich von 2030 – mit bis zu 3 Bildern'} · ${left > 0 ? `noch ${left + 1} Tage` : 'heute letzter Tag!'}</small></span>
        <span class="recap-card-go">›</span>
      </button>`;
  }
  if (p === 'sealed') {
    if (today() > '2027-01-10') return '';
    return `
      <button class="cap30-card is-sealed" data-action="cap30-open">
        <span class="cap30-icon">🔒</span>
        <span><strong>Zeitkapsel versiegelt</strong><small>Sie öffnet sich am 1. Januar 2030 – für alle gleichzeitig</small></span>
      </button>`;
  }
  if (state.cap30Seen && today() > '2030-01-31') return '';
  return `
    <button class="cap30-card is-open" data-action="cap30-open">
      <span class="cap30-icon">🎉</span>
      <span><strong>Die Zeitkapsel ist offen!</strong><small>Was ihr euch 2026 geschrieben habt – antippen</small></span>
      <span class="recap-card-go">›</span>
    </button>`;
}

// ---------------------------------------------------------------- Befüllen
function editorHtml(state, msg = '') {
  const c = state.capsule || {};
  const left = daysBetween(today(), LAST);
  const slots = [0, 1, 2]
    .map((i) =>
      imgs[i]
        ? `<div class="cap30-slot has-img"><img src="${imgSrc(imgs[i])}" alt="" /><button class="cap30-x" data-v="rm" data-i="${i}" aria-label="Bild entfernen">×</button></div>`
        : `<label class="cap30-slot"><span>＋<small>Bild</small></span><input type="file" accept="image/*" data-cap-img="${i}" hidden /></label>`,
    )
    .join('');
  const cloud = !hasPass()
    ? '⚠️ Du bist noch nicht in der Freundesgruppe (Tab 🏆 Freunde) – bis dahin liegt alles nur auf deinem Handy.'
    : c.cloud === 'missing'
      ? '⚠️ Die Kapsel ist auf dem Server noch nicht eingerichtet (Jesse: Update 6). Gespeichert ist es erst mal auf deinem Handy.'
      : c.cloud === false
        ? '⚠️ Letztes Mal nicht durchgekommen (offline?). Einfach nochmal speichern.'
        : c.saved
          ? '🔐 Sicher in der Kapsel (verschlüsselt).'
          : '';
  return `
    <button class="wn-x" data-v="close" aria-label="Schließen">×</button>
    <div class="cap30-hero">📦</div>
    <h2>Zeitkapsel 2030</h2>
    <p class="wn-sub">Eine Nachricht an euch selbst – und an die Gruppe. Am <strong>1. Januar 2030</strong> öffnet sie sich für alle gleichzeitig. Bis zum 31.12. (${left > 0 ? `noch ${left + 1} Tage` : 'heute!'}) kannst du immer wieder weiterschreiben.</p>
    <textarea class="cap30-text" data-keep="1" maxlength="${MAX_TEXT}" rows="7" placeholder="Liebes Ich von 2030, gerade ist Dezember 2026 und …&#10;&#10;Was machst du gerade? Wer ist dir wichtig? Was willst du bis 2030 geschafft haben? Was soll die Gruppe dann noch wissen?">${esc(c.text || '')}</textarea>
    <p class="cap30-label">Bis zu 3 Bilder</p>
    <div class="cap30-slots">${slots}</div>
    ${msg ? `<p class="cap30-msg">${msg}</p>` : ''}
    ${cloud ? `<p class="cap30-cloud">${cloud}</p>` : ''}
    <button class="set-btn cap30-save" data-v="save"${busy ? ' disabled' : ''}>${busy ? '📦 Wird verstaut …' : '📦 In die Kapsel legen'}</button>
    ${state.capsulePaid ? '' : `<p class="cap30-cloud">Fürs Befüllen gibt’s einmal +${CAPSULE_POINTS} P.</p>`}`;
}

function sealedHtml(state) {
  const c = state.capsule || {};
  return `
    <button class="wn-x" data-v="close" aria-label="Schließen">×</button>
    <div class="cap30-hero">🔒</div>
    <h2>Versiegelt bis 2030</h2>
    <p class="wn-sub">${c.text || c.n ? 'Deine Nachricht liegt sicher drin. Was genau? Das erfährst du am 1. Januar 2030 😏' : 'Diesmal hast du nichts hineingelegt – aber die Kapsel der anderen öffnet sich am 1.1.2030 auch für dich.'}</p>
    <button class="set-btn wn-go" data-v="close">Okay</button>`;
}

async function openHtml() {
  let list;
  try {
    list = await vaultAll(KIND);
  } catch {
    return `<button class="wn-x" data-v="close">×</button><h2>📦 Zeitkapsel</h2><p class="wn-sub">Ich komm gerade nicht an die Kapsel – bist du online? 📶</p>`;
  }
  list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'de'));
  const cards = list
    .map((e) => {
      const av = presetAvatar(e.name);
      return `
        <article class="cap30-entry">
          <header>${av ? `<img class="avatar" src="${av}" alt="" style="--size:36px" />` : '<span class="cap30-av">📦</span>'}<strong>${esc(cap(e.name))}</strong><small>Dezember 2026</small></header>
          ${e.text ? `<p>${esc(e.text).replace(/\n/g, '<br>')}</p>` : ''}
          ${(e.imgs || []).filter(Boolean).length ? `<div class="cap30-pics">${e.imgs.filter(Boolean).map((b) => `<img src="${imgSrc(b)}" alt="" />`).join('')}</div>` : ''}
        </article>`;
    })
    .join('');
  return `
    <button class="wn-x" data-v="close" aria-label="Schließen">×</button>
    <div class="cap30-hero">🎉</div>
    <h2>Die Zeitkapsel ist offen!</h2>
    <p class="wn-sub">Das habt ihr euch im Dezember 2026 hineingelegt. ${list.length} ${list.length === 1 ? 'Nachricht' : 'Nachrichten'}.</p>
    ${cards || '<p class="wn-sub">Hm, die Kapsel ist leer 🥲</p>'}`;
}

export async function openCapsule({ render, award }) {
  const p = phase();
  if (p === 'sealed') return openVaultSheet(sealedHtml(loadState()));
  if (p === 'open') {
    const s = loadState();
    if (!s.cap30Seen) {
      s.cap30Seen = true;
      saveState(s);
    }
    openVaultSheet('<div class="cap30-hero">📦</div><h2>Kapsel wird geöffnet …</h2>');
    updateVaultSheet(await openHtml());
    render();
    return;
  }
  await loadImgs();
  const redraw = (msg) => updateVaultSheet(editorHtml(loadState(), msg));
  openVaultSheet(editorHtml(loadState()), {
    onChange: async (input) => {
      const i = Number(input.dataset.capImg);
      const file = input.files?.[0];
      if (!file || !(i >= 0 && i < SLOTS)) return;
      pending++;
      try {
        imgs[i] = await imgFromFile(file);
        await savePhoto(key(i), imgs[i]);
        redraw('Bild drin – zum Speichern unten auf „In die Kapsel legen“ tippen.');
      } catch {
        redraw('Das Bild ging nicht 😕');
      } finally {
        pending--;
      }
    },
    onClick: async (v, b) => {
      if (v === 'rm') {
        const i = Number(b.dataset.i);
        imgs[i] = null;
        await deletePhoto(key(i)).catch(() => {});
        redraw();
      }
      if (v === 'save') {
        if (phase() !== 'fill' || busy) return;
        if (pending) return redraw('Moment, das Bild lädt noch … ⏳');
        const text = (document.querySelector('.cap30-text')?.value || '').trim().slice(0, MAX_TEXT);
        if (!text && !imgs.some(Boolean)) return redraw('Schreib erst was rein (oder leg ein Bild dazu) ✍️');
        busy = true;
        redraw();
        const s = loadState();
        let cloud = false;
        if (hasPass()) {
          cloud = await vaultPut(KIND, { name: s.name.trim(), text, imgs }).catch(() => false);
        }
        busy = false;
        const s2 = loadState();
        s2.capsule = { text, n: imgs.filter(Boolean).length, saved: Date.now(), cloud };
        saveState(s2);
        if (!s2.capsulePaid && text.length >= 20) {
          s2.capsulePaid = true;
          closeVaultSheet();
          award(s2, { task: 'zeitkapsel', cat: 'soziales', variant: 0, label: '📦 Zeitkapsel 2030 befüllt', points: CAPSULE_POINTS });
          return;
        }
        redraw(cloud === true ? '✅ Gespeichert! Du kannst bis zum 31.12. jederzeit weiterschreiben.' : '💾 Auf dem Handy gespeichert.');
        render();
      }
    },
  });
}
