// 🔒 Profile: Jedes Profil gibt es nur einmal + Speicherstand automatisch in der Cloud.
//
// - Beim Start wird der Name auf dem Server „beansprucht“ (supabase/update-4-profile.sql).
//   Danach ist er für alle anderen Handys vergeben.
// - Der komplette Stand geht verschlüsselt hoch: einmal mit dem persönlichen
//   Wiederherstellungs-Code (nur du), einmal mit dem Gruppen-Passwort (für Jesses Freigabe).
// - Neues Handy: Profil wählen → Code eingeben → alles ist wieder da.
//   Code verloren: Jesse gibt das Profil im Admin-Bereich frei, dann einfach neu wählen.
import { api, rpc, seal, open, deriveKey, groupKey, hasPass, cache, loadProfiles, claimInfo, myId } from './cloud.js';
import { esc } from './util.js';

const CLAIM_KEY = 'kora-claim'; // { name, code, ok, checked, shown }
const BACKUP_AT = 'kora-backup-at';
const RECHECK = 6 * 3600e3; // höchstens alle 6 h beim Server nachfragen

// Kurze Wörter ohne Umlaute – leicht abzuschreiben (128 → 4 Wörter ≈ 268 Mio. Möglichkeiten)
const WORDS = (
  'apfel adler anker ameise banane baer birne blume boot brot burg dach delfin drache eis elch ente eule feder fisch ' +
  'flamme fuchs gabel garten geist gold gurke hafen hai hase held herz himmel honig hut igel insel jacke kaffee kamel ' +
  'kerze kiwi koala koch krone kuchen lampe loewe luchs mango maus meer melone mond moos nebel nest nudel ofen orange ' +
  'otter palme panda pilz pirat pizza planet pony puma quokka rabe rakete regen ring robbe rose sand schaf schiff sonne ' +
  'stern sturm tal tiger tomate turm uhu vogel vulkan wal wald welle wind wolf wolke zebra ziege zitrone zwerg berg ' +
  'biene blitz dino erdbeere fee frosch gans gecko hummel kaktus keks kirsche koffer lama lava limo muschel nashorn oase ' +
  'papagei pinguin radio ritter schnee socke tasse tukan wurm bagger falke'
).split(' ');

export function newCode() {
  const r = crypto.getRandomValues(new Uint32Array(4));
  return [...r].map((n) => WORDS[n % WORDS.length]).join('-');
}
export const normCode = (c) =>
  String(c || '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/[^a-z]+/g, '-')
    .replace(/^-+|-+$/g, '');

async function sha(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const codeHash = (name, code) => sha(`kora-code:${name}:${normCode(code)}`);
const codeKey = (name, code) => deriveKey(normCode(code), `kora-save:${name}`);
export const profileKey = (name) => String(name || '').trim().toLowerCase().slice(0, 20);

// ---------- Was dieses Handy über sein Profil weiß ----------

export function getClaim() {
  try {
    return JSON.parse(localStorage.getItem(CLAIM_KEY)) || null;
  } catch {
    return null;
  }
}
function setClaim(c) {
  try {
    if (c) localStorage.setItem(CLAIM_KEY, JSON.stringify(c));
    else localStorage.removeItem(CLAIM_KEY);
  } catch {
    /* egal */
  }
}
export function markCodeShown() {
  const c = getClaim();
  if (c) setClaim({ ...c, shown: true });
}

// Am PC beim Entwickeln nie echte Profile beanspruchen (sonst schnappt sich der Test-Browser „Jesse“)
// – zum Testen: localStorage 'kora-dev-claim' = '1'
const DEV_BLOCK = (() => {
  try {
    return import.meta.env.DEV && localStorage.getItem('kora-dev-claim') !== '1';
  } catch {
    return false;
  }
})();

// null = noch unbekannt, false = SQL-Update fehlt (dann gilt alles wie früher)
export const acct = { supported: null };

async function call(fn, args) {
  if (DEV_BLOCK) {
    acct.supported = false;
    return 'unsupported';
  }
  try {
    const r = await rpc(fn, args);
    acct.supported = true;
    return r;
  } catch (err) {
    if (/api 404/.test(err.message)) {
      acct.supported = false;
      return 'unsupported';
    }
    throw err;
  }
}

// Gehört dieses Profil wirklich diesem Handy? (Admin & Debug hängen daran)
export function ownsProfile(name) {
  if (DEV_BLOCK || acct.supported === false || cache.profiles === false) return true; // Server kennt noch keine Profile (oder PC-Test)
  const c = getClaim();
  return Boolean(c?.ok && c.name === profileKey(name));
}

// Namen, die einem anderen Handy gehören (für die Auswahl beim Start)
export function takenNames() {
  if (!cache.profiles) return new Set();
  const mine = getClaim()?.ok ? getClaim().name : null;
  return new Set([...cache.profiles].filter(([n, owner]) => owner && n !== mine).map(([n]) => n));
}

// ---------- Beim Start: Profil sichern ----------
// Ergebnis: null (alles gut / später nochmal) | 'code' (neuen Code zeigen) | 'taken' (gehört einem anderen Handy)
let checking = false;
export async function ensureClaim(state, { force = false } = {}) {
  const name = profileKey(state?.name);
  if (!name || checking) return null;
  const c = getClaim();
  const same = c?.name === name;
  if (!force && same && c.ok && Date.now() - (c.checked || 0) < RECHECK) return c.shown ? null : 'code';
  checking = true;
  try {
    const code = same && c.code ? c.code : newCode();
    const r = await call('kora_claim', { p_name: name, p_hash: await codeHash(name, code) });
    if (r === 'unsupported' || r === 'auth' || r === 'bad') return null;
    const now = Date.now();
    if (r === 'mine') {
      claimInfo.lost = false;
      if (same && c.code) {
        setClaim({ ...c, ok: true, checked: now });
        return c.shown ? null : 'code';
      }
      // Profil gehört uns, aber der Code ist hier nicht (mehr) bekannt → neuen setzen
      if ((await call('kora_set_code', { p_name: name, p_hash: await codeHash(name, code) })) !== 'ok') return null;
      setClaim({ name, code, ok: true, checked: now, shown: false });
      return 'code';
    }
    if (r === 'new' || r === 'released' || r === 'released_save') {
      claimInfo.lost = false;
      setClaim({ name, code, ok: true, checked: now, shown: false });
      return 'code';
    }
    if (r === 'taken') {
      // Neue Anmeldung auf demselben Handy (Sitzung verloren) → mit dem gemerkten Code zurückholen
      if (same && c.code && (await call('kora_recover', { p_name: name, p_hash: await codeHash(name, c.code) })) === 'ok') {
        claimInfo.lost = false;
        setClaim({ ...c, ok: true, checked: now });
        return null;
      }
      claimInfo.lost = true;
      setClaim({ name, code: same ? c.code || null : null, ok: false, checked: now, shown: true });
      return 'taken';
    }
    return null;
  } catch {
    return null; // offline – beim nächsten Start nochmal
  } finally {
    checking = false;
  }
}

// ---------- Auswahl beim ersten Start ----------
// { status: 'ok' | 'restored' | 'needpass' | 'taken' | 'offline', state? }
export async function claimOnStart(rawName) {
  const name = profileKey(rawName);
  const c = getClaim();
  if (c?.ok && c.name === name) return { status: 'ok' };
  const code = newCode();
  let r;
  try {
    r = await call('kora_claim', { p_name: name, p_hash: await codeHash(name, code) });
  } catch {
    return { status: 'offline' };
  }
  if (r === 'unsupported' || r === 'auth' || r === 'bad') return { status: 'offline' };
  if (r === 'taken') return { status: 'taken' };
  if (r === 'mine') {
    await call('kora_set_code', { p_name: name, p_hash: await codeHash(name, code) }).catch(() => null);
  }
  claimInfo.lost = false;
  setClaim({ name, code, ok: true, checked: Date.now(), shown: false });
  cache.profiles = null;
  if (r !== 'released_save' && r !== 'mine') return { status: 'ok' };
  // Freigegebenes Profil mit altem Stand → über das Gruppen-Passwort zurückholen
  return restoreReleased(name);
}

async function fetchSaveRow(name) {
  const [row] = await api(`profile_saves?select=data,gdata,updated_at&name=eq.${encodeURIComponent(name)}`);
  return row || null;
}

// Alter Stand eines freigegebenen Profils (braucht das Gruppen-Passwort)
export async function restoreReleased(name, pass = null) {
  let row;
  try {
    row = await fetchSaveRow(name);
  } catch {
    return { status: 'ok' };
  }
  if (!row?.gdata) return { status: 'ok' }; // nichts gesichert → normal weiter
  if (!pass && !hasPass()) return { status: 'needpass' };
  const state = await open(row.gdata, pass ? await groupKey(pass) : null).catch(() => null);
  if (!state) return { status: pass ? 'wrongpass' : 'needpass' };
  if (pass) localStorage.setItem('kora-capsule-pass', pass); // passt → gleich fürs Scoreboard merken
  return { status: 'restored', state };
}

// Mit Code aufs neue Handy holen
// { status: 'restored', state } | { status: 'ok' } (kein Stand gesichert) | 'wrong' | 'locked' | 'offline'
export async function recoverWithCode(rawName, rawCode) {
  const name = profileKey(rawName);
  const code = normCode(rawCode);
  if (code.split('-').length < 4) return { status: 'wrong' };
  let r;
  try {
    r = await call('kora_recover', { p_name: name, p_hash: await codeHash(name, code) });
  } catch {
    return { status: 'offline' };
  }
  if (r === 'wrong' || r === 'locked' || r === 'none') return { status: r === 'none' ? 'wrong' : r };
  if (r !== 'ok') return { status: 'offline' };
  claimInfo.lost = false;
  setClaim({ name, code, ok: true, checked: Date.now(), shown: true });
  cache.profiles = null;
  cache.members = null;
  try {
    const row = await fetchSaveRow(name);
    const state = row && (await open(row.data, await codeKey(name, code)));
    if (state) return { status: 'restored', state };
  } catch {
    /* unten */
  }
  return { status: 'ok' };
}

// Neuen Code erstellen (alter gilt dann nicht mehr)
export async function renewCode(state) {
  const name = profileKey(state.name);
  const code = newCode();
  const r = await call('kora_set_code', { p_name: name, p_hash: await codeHash(name, code) });
  if (r !== 'ok') return null;
  setClaim({ ...(getClaim() || {}), name, code, ok: true, checked: Date.now(), shown: false });
  lastSig = ''; // Stand mit dem neuen Code neu verschlüsseln
  return code;
}

// ---------- Automatische Sicherung ----------

let lastSig = '';
let timer = null;
let pending = null;

export function scheduleBackup(state) {
  const c = getClaim();
  if (DEV_BLOCK || !c?.ok || !c.code || acct.supported === false || c.name !== profileKey(state?.name)) return;
  const json = JSON.stringify(state);
  if (json === lastSig) return;
  clearTimeout(timer);
  pending = { json, c };
  timer = setTimeout(flushBackup, 6000);
}

export async function flushBackup() {
  clearTimeout(timer);
  const job = pending;
  pending = null;
  if (!job) return;
  try {
    const obj = JSON.parse(job.json);
    const body = { name: job.c.name, data: await seal(obj, await codeKey(job.c.name, job.c.code)), updated_at: new Date().toISOString() };
    if (hasPass()) body.gdata = await seal(obj).catch(() => undefined);
    await api('profile_saves?on_conflict=name', { method: 'POST', body, prefer: 'resolution=merge-duplicates,return=minimal' });
    lastSig = job.json;
    localStorage.setItem(BACKUP_AT, String(Date.now()));
  } catch (err) {
    if (/api 404/.test(err.message)) acct.supported = false;
    // offline o. Ä. → beim nächsten Speichern wieder
  }
}

export const lastBackupAt = () => Number(localStorage.getItem(BACKUP_AT)) || 0;

// ---------- Admin ----------

export async function releaseProfile(name) {
  return call('kora_release', { p_name: profileKey(name) });
}

// Kommt eine „Nachricht von Kora“ wirklich von Jesses Handy?
export async function isFromAdmin(sender) {
  if (!cache.profiles || Date.now() - (cache.profilesAt || 0) > 600e3) await loadProfiles();
  if (cache.profiles === false) return true; // Server kennt noch keine Profile → wie früher
  if (!cache.profiles) return null; // offline → später nochmal
  return cache.profiles.get('jesse') === sender;
}

export { myId };

// ---------- Fenster: Code zeigen / Profil gehört einem anderen Handy ----------

let el = null;
function sheet(html, onClick) {
  closeSheet();
  el = document.createElement('div');
  el.className = 'wn acc';
  el.innerHTML = `<div class="wn-sheet acc-sheet" role="dialog" aria-modal="true">${html}</div>`;
  el.addEventListener('click', (e) => onClick(e.target.closest('[data-acc]')?.dataset.acc, e));
  document.body.appendChild(el);
  requestAnimationFrame(() => el?.classList.add('is-in'));
}
export function closeSheet() {
  el?.remove();
  el = null;
}

export function codeBlock(code) {
  return `<div class="acc-code" aria-label="Wiederherstellungs-Code">${code
    .split('-')
    .map((w) => `<span>${esc(w)}</span>`)
    .join('')}</div>`;
}

export function openCodeSheet({ name, code, again = false, onClose } = {}) {
  sheet(
    `<button class="wn-x" data-acc="close" aria-label="Schließen">×</button>
     <div class="acc-icon">🔐</div>
     <h2>${again ? 'Dein Wiederherstellungs-Code' : 'Dein Profil ist gesichert!'}</h2>
     <p class="wn-sub">„${esc(name)}“ gehört jetzt nur dir, und Kora sichert deinen Stand automatisch. Mit diesem Code holst du alles auf ein neues Handy:</p>
     ${codeBlock(code)}
     <p class="acc-warn">📸 <strong>Mach jetzt einen Screenshot</strong> oder schreib ihn dir auf. Ohne Code kann nur Jesse dein Profil freigeben.</p>
     <div class="acc-btns">
       <button class="set-btn is-quiet" data-acc="copy">📋 Kopieren</button>
       <button class="set-btn" data-acc="close">✓ Hab ich gesichert</button>
     </div>`,
    (act, e) => {
      if (act === 'copy') {
        navigator.clipboard?.writeText(code).then(
          () => (e.target.closest('button').textContent = '✓ Kopiert'),
          () => {}
        );
        return;
      }
      if (act === 'close') {
        markCodeShown();
        closeSheet();
        onClose?.();
      }
    }
  );
}

export function openTakenSheet({ name, onRestored, onRename }) {
  let busy = false;
  sheet(
    `<div class="acc-icon">🔒</div>
     <h2>„${esc(name)}“ ist auf einem anderen Handy</h2>
     <p class="wn-sub">Jedes Profil gibt es nur einmal. Bist du das? Dann gib deinen Wiederherstellungs-Code ein. Bis dahin wird hier nichts hochgeladen, dein Stand auf diesem Handy bleibt aber erhalten.</p>
     <input class="ob-input acc-input" data-acc-code type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="wort-wort-wort-wort" />
     <p class="acc-err" data-acc-err></p>
     <div class="acc-btns">
       <button class="set-btn is-quiet" data-acc="rename">Anderen Namen</button>
       <button class="set-btn" data-acc="recover">Profil holen</button>
     </div>
     <button class="acc-later" data-acc="close">Später</button>`,
    async (act) => {
      if (act === 'close') return closeSheet();
      if (act === 'rename') {
        closeSheet();
        return onRename?.();
      }
      if (act !== 'recover' || busy) return;
      const err = el.querySelector('[data-acc-err]');
      busy = true;
      err.textContent = 'Moment …';
      const res = await recoverWithCode(name, el.querySelector('[data-acc-code]').value);
      busy = false;
      if (res.status === 'restored' || res.status === 'ok') {
        closeSheet();
        // Auf diesem Handy liegt ja schon ein Stand → der bleibt und wird hochgeladen
        return onRestored?.();
      }
      err.textContent = recoverError(res.status);
    }
  );
}

export function recoverError(status) {
  return status === 'locked'
    ? 'Zu viele Versuche – warte 15 Minuten 🙈'
    : status === 'offline'
      ? 'Keine Verbindung – versuch’s gleich nochmal.'
      : 'Der Code passt nicht. Schau nochmal auf deinen Screenshot.';
}

// ---------- Einstellungen ----------

export function accountCard(state) {
  const c = getClaim();
  const mine = c?.ok && c.name === profileKey(state.name);
  const fileNote = '<p class="acc-file">Zusätzlich kannst du eine Datei sichern, z. B. in „Dateien“ oder per AirDrop (ohne Fotos).</p>';
  if (acct.supported === false || cache.profiles === false)
    return `<p>Alles ist nur auf diesem Gerät gespeichert. Mach ab und zu eine Sicherung – z. B. in „Dateien“ oder per AirDrop. (Fotos sind nicht enthalten.)</p>`;
  if (c && !c.ok && c.name === profileKey(state.name))
    return `<p class="acc-status is-bad">🔒 „${esc(state.name)}“ ist gerade auf einem anderen Handy. Hier wird nichts gesichert, bis du dein Profil mit dem Code zurückholst.</p>
      <div class="acc-row"><button class="set-btn" data-action="acc-taken">🔑 Code eingeben</button></div>${fileNote}`;
  if (!mine) return `<p class="acc-status">☁️ Die automatische Sicherung startet, sobald du online bist.</p>${fileNote}`;
  const at = lastBackupAt();
  const when = at
    ? new Date(at).toDateString() === new Date().toDateString()
      ? `heute ${new Date(at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`
      : new Date(at).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })
    : 'gleich';
  return `<p class="acc-status is-ok">☁️ <strong>„${esc(state.name)}“ gehört nur dir.</strong> Dein Stand wird automatisch gesichert · zuletzt ${when}${hasPass() ? '' : '<br /><small>Tipp: Mit dem Gruppen-Passwort (Kapselautomat) kann Jesse dein Profil auch ohne Code retten.</small>'}</p>
    <div class="acc-row">
      <button class="set-btn" data-action="acc-code">🔐 Code anzeigen</button>
      <button class="set-btn is-quiet" data-action="acc-renew">🔄 Neuer Code</button>
    </div>${fileNote}`;
}
