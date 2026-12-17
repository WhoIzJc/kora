// 👑 Admin – nur für Jesse.
// Kora richtet Leuten Nachrichten aus und verschenkt Punkte/Tokens – beim Empfänger steht nur „Kora“,
// nie Jesses Name. Läuft über das verschlüsselte Postfach (gifts-Tabelle) mit kind: 'kora'.
import { cache, refresh, sendGift, hasPass, loadProfiles } from './cloud.js';
import { adminReady } from './account.js';
import { categories } from './categories.js';
import { addEntry, loadState, saveState } from './store.js';
import { koraImg } from './kora.js';
import { esc } from './util.js';

export const MAX_GIFT = 1000; // mehr nimmt ein Handy pro Nachricht nicht an
const MAX_TEXT = 400;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

let sending = false;

export function adminView(state) {
  const log = (state.adminLog || []).slice(0, 8);
  let people;
  if (!hasPass()) people = '<p class="debug-warn">Erst im Freunde-Tab das Gruppen-Passwort eingeben – sonst weiß Kora nicht, wer da ist.</p>';
  else if (!cache.members) people = `<p class="tab-sub" data-admin-boot>${cache.error ? 'Offline – gerade keine Verbindung.' : 'Lade Leute …'}</p>`;
  else
    people = `
      <label class="admin-all"><input type="checkbox" data-admin-all /> <strong>Alle</strong></label>
      <div class="admin-people">
        ${cache.members
          .map(
            (m) => `
          <label class="admin-person">
            <input type="checkbox" name="to" value="${esc(m.id)}" data-name="${esc(m.name)}" />
            <span>${esc(cap(m.name))}${m.me ? ' <small>(du)</small>' : ''}</span>
          </label>`
          )
          .join('')}
      </div>`;

  return `
    <div class="tab-page settings">
      <a class="back" href="#/debug">‹ Debug</a>
      <h1 class="page-title">👑 Admin</h1>
      <p class="tab-sub">Alles hier kommt bei den anderen <strong>von Kora</strong> an – dein Name taucht nirgends auf.</p>
      <form class="set-card admin-form" data-admin-form novalidate>
        <h3>An wen?</h3>
        ${people}
        <h3>Kora soll ausrichten …</h3>
        <textarea name="text" maxlength="${MAX_TEXT}" rows="4" placeholder="z. B. Ich hab gehört, du hattest heute einen harten Tag – ich bin stolz auf dich 💛"></textarea>
        <h3>Geschenk (optional)</h3>
        <div class="admin-gift">
          <input type="number" name="points" min="0" step="1" placeholder="0" inputmode="numeric" />
          <select name="mode">
            <option value="tokens">🪙 Tokens (nur zum Ausgeben)</option>
            ${categories.map((c) => `<option value="${c.id}">${c.icon} Punkte in ${esc(c.name)} (zählt fürs Level)</option>`).join('')}
          </select>
        </div>
        <small class="admin-hint">Höchstens ${MAX_GIFT} pro Person und Nachricht. Kommt an, sobald die Person Kora das nächste Mal öffnet.</small>
        <button class="set-btn" type="submit" ${sending ? 'disabled' : ''}>💌 Von Kora schicken</button>
      </form>
      ${profilesCard()}
      ${
        log.length
          ? `<section class="set-card"><h3>Zuletzt geschickt</h3><ul class="admin-log">${log
              .map((l) => `<li><strong>${esc(l.to)}</strong> · ${esc(l.what)} <small>${new Date(l.at).toLocaleString('de-DE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></li>`)
              .join('')}</ul></section>`
          : ''
      }
    </div>`;
}

export function hydrateAdmin(root, render) {
  if (root.querySelector('[data-admin-boot]') && !cache.loading && !cache.error) refresh().then(render);
  if (root.querySelector('[data-admin-profiles]') && !profilesLoading) {
    profilesLoading = true;
    loadProfiles().finally(() => {
      profilesLoading = false;
      profilesLoaded = true;
      render();
    });
  }
}

// 🔒 Wer hat welches Profil? Freigeben = Person kann es auf einem neuen Handy neu wählen
let profilesLoading = false;
let profilesLoaded = false;
function profilesCard() {
  const rows = cache.profileRows;
  let body;
  if (cache.profiles === false) body = '<p class="debug-warn">Erst <code>supabase/update-4-profile.sql</code> im Supabase-Dashboard ausführen.</p>';
  else if (!rows || !profilesLoaded) body = '<p class="tab-sub" data-admin-profiles>Lade Profile …</p>';
  else
    body = `<ul class="admin-profiles">${[...rows]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(
        (r) => `<li>
          <span><strong>${esc(cap(r.name))}</strong> <small>${r.owner ? (r.claimed_at ? 'seit ' + new Date(r.claimed_at).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' }) : 'vergeben') : 'frei'}</small></span>
          ${r.owner && r.name !== 'jesse' ? `<button class="set-btn is-quiet" data-action="acc-release" data-name="${esc(r.name)}">Freigeben</button>` : r.owner ? '<small>👑</small>' : '<small>🔓</small>'}
        </li>`
      )
      .join('')}</ul>`;
  return `<section class="set-card">
    <h3>🔒 Profile</h3>
    <p class="tab-sub">Handy verloren und Code weg? Freigeben – dann kann die Person ihr Profil auf dem neuen Handy einfach wieder auswählen. Mit dem Gruppen-Passwort holt sie ihren alten Stand zurück.</p>
    ${body}
  </section>`;
}
export const resetAdminProfiles = () => (profilesLoaded = false);

export function adminChange(e) {
  if (!e.target.matches('[data-admin-all]')) return false;
  e.target.closest('form').querySelectorAll('input[name="to"]').forEach((i) => (i.checked = e.target.checked));
  return true;
}

export async function adminSubmit(form, { render, showToast }) {
  if (sending) return;
  const f = new FormData(form);
  const text = String(f.get('text') || '').trim().slice(0, MAX_TEXT);
  const points = Math.min(MAX_GIFT, Math.max(0, Math.round(Number(f.get('points')) || 0)));
  const mode = String(f.get('mode') || 'tokens');
  const to = [...form.querySelectorAll('input[name="to"]:checked')].map((i) => ({ id: i.value, name: i.dataset.name }));
  if (!to.length) return showToast('Wähl erst aus, an wen 😉', { mood: 'question' });
  if (!text && !points) return showToast('Schreib was oder gib Punkte mit.', { mood: 'question' });
  sending = true;
  const ready = await adminReady().catch(() => null);
  if (ready !== true) {
    sending = false;
    return showToast(
      ready === null
        ? 'Gerade keine Verbindung – versuch’s gleich nochmal.'
        : 'Dieses Handy ist beim Server gerade nicht als Jesse eingetragen – die anderen würden die Nachricht nicht bekommen. Einstellungen → Profil/Code prüfen.',
      { mood: 'sad' }
    );
  }
  let ok = 0;
  for (const p of to) {
    try {
      await sendGift(p.id, { kind: 'kora', text, points, mode });
      ok++;
    } catch {
      /* einzelne Fehlschläge zählen wir unten */
    }
  }
  sending = false;
  const cat = categories.find((c) => c.id === mode);
  const what = [text ? `„${text.length > 40 ? text.slice(0, 40) + '…' : text}“` : '', points ? `+${points} ${cat ? `P ${cat.icon}` : '🪙'}` : '']
    .filter(Boolean)
    .join(' · ');
  const s = loadState();
  s.adminLog = [{ to: to.map((p) => cap(p.name)).join(', '), what, at: Date.now() }, ...(s.adminLog || [])].slice(0, 20);
  saveState(s);
  render();
  if (ok === to.length) showToast(`<strong>Kora richtet’s aus!</strong> ${ok === 1 ? cap(to[0].name) : `${ok} Leute`} 💌`, { mood: 'wink' });
  else showToast(`Nur ${ok} von ${to.length} angekommen – bist du online?`, { mood: 'sad' });
}

// ---------- Empfänger ----------

// Eine Kora-Nachricht aus dem Postfach einlösen (true = Toast nötig)
export function receiveKora(g) {
  const s = loadState();
  const points = Math.min(MAX_GIFT, Math.max(0, Math.round(Number(g.points) || 0)));
  const text = String(g.text || '').slice(0, MAX_TEXT);
  if (!text && !points) return false;
  const cat = categories.find((c) => c.id === g.mode);
  if (points && cat) addEntry(s, { task: 'kora-gift', cat: cat.id, label: 'Geschenk von Kora 🎁', points });
  else if (points) s.tokens = (s.tokens || 0) + points;
  s.koraNotes = [...(s.koraNotes || []), { id: String(g.id), text, points, cat: cat?.id || null, at: Date.now() }];
  saveState(s);
  return true;
}

export function koraNotesCard(state) {
  const n = (state.koraNotes || [])[0];
  if (!n) return '';
  const cat = categories.find((c) => c.id === n.cat);
  const gift = n.points ? `<p class="kora-note-gift">🎁 +${n.points} ${cat ? `Punkte in ${cat.icon} ${esc(cat.name)}` : 'Tokens 🪙'}</p>` : '';
  const more = state.koraNotes.length > 1 ? `<small>noch ${state.koraNotes.length - 1} weitere</small>` : '';
  return `
    <section class="kora-note">
      <div class="kora-note-kora">${koraImg(n.text ? 'love' : 'cheer', 70)}</div>
      <div class="kora-note-body">
        <span class="kora-name">Kora richtet dir aus${n.from ? ` – von <strong>${esc(cap(n.from))}</strong>` : ''}</span>
        ${n.text ? `<p class="kora-note-text">${esc(n.text).replace(/\n/g, '<br />')}</p>` : '<p class="kora-note-text">Einfach so, weil du toll bist 💛</p>'}
        ${gift}
        <div class="kora-note-btns">${n.from ? '<button class="set-btn" data-action="kora-note-reply">↩ Antworten</button>' : ''}<button class="set-btn is-quiet" data-action="kora-note-ok">💛 Danke, Kora!</button></div> ${more}
      </div>
    </section>`;
}

export function koraNoteDone(state) {
  state.koraNotes = (state.koraNotes || []).slice(1);
}
