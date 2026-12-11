// Push-Benachrichtigungen: Reaktionen auf dein Tagesfoto + tägliche Erinnerung ans Tagesziel.
// Der Server (Supabase-Funktion kora-push) kennt nur die Push-Adresse des Handys,
// die Uhrzeit-Einstellung und an welchem Tag zuletzt das Tagesziel geschafft wurde.
import { api, callFunction, myId, hasPass } from './cloud.js';
import { dayKey } from './store.js';

const VAPID_PUBLIC = 'BHJxb4o8kYyIhUzlRPUjqi5isJkGSG2gPtXrb0aCQ-rZEAPFYYo8gGQSLCMiSol4LhJ3Y0NEjdEp9sN_-OfC3IU';

export const REMIND_HOURS = [17, 18, 19, 20, 21];

const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;

// 'ok' | 'install' (iPhone: erst zum Home-Bildschirm) | 'unsupported' | 'denied'
export function pushStatus() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    return isIOS() && !standalone() ? 'install' : 'unsupported';
  }
  if (Notification.permission === 'denied') return 'denied';
  return 'ok';
}

const b64ToBytes = (s) => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  return Uint8Array.from(atob((s + pad).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
};

const todayPoints = (state) => Object.values(state.history?.[dayKey()] || {}).reduce((a, v) => a + (Number(v) || 0), 0);
const goalDay = (state) => (todayPoints(state) >= (state.dailyGoal || 100) ? dayKey() : state.pushGoalDay || null);

async function currentSub() {
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

function row(state, sub, uid) {
  const prefs = state.push || {};
  return {
    owner: uid,
    endpoint: sub.endpoint,
    sub: sub.toJSON(),
    tz_offset: new Date().getTimezoneOffset(),
    remind_hour: REMIND_HOURS.includes(prefs.hour) ? prefs.hour : 19,
    daily: prefs.daily !== false,
    reactions: prefs.reactions !== false,
    goal_day: goalDay(state),
    updated_at: new Date().toISOString(),
  };
}

// Einschalten (muss von einem Tipp ausgelöst werden – sonst fragt iOS nicht)
export async function enablePush(state) {
  if (!hasPass()) throw new Error('nopass');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('denied');
  const step = (name, p) => p.catch((err) => Promise.reject(new Error(`${name}: ${err?.name || ''} ${err?.message || err}`.trim())));
  const reg = await step('SW', navigator.serviceWorker.getRegistration().then((r) => r || navigator.serviceWorker.ready));
  if (!reg?.pushManager) throw new Error('SW: kein PushManager');
  const opts = { userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC) };
  let sub = await reg.pushManager.getSubscription();
  // Alte Anmeldung mit anderem Schlüssel? → weg damit
  if (sub && sub.options?.applicationServerKey) {
    const old = new Uint8Array(sub.options.applicationServerKey);
    if (old.join() !== opts.applicationServerKey.join()) {
      await sub.unsubscribe().catch(() => {});
      sub = null;
    }
  }
  if (!sub) sub = await step('Abo', reg.pushManager.subscribe(opts));
  await step('Server', api('push_subs?on_conflict=endpoint', {
    method: 'POST',
    body: row(state, sub, await myId()),
    prefer: 'resolution=merge-duplicates,return=minimal',
  }));
  lastSig = '';
}

export async function disablePush() {
  const sub = await currentSub().catch(() => null);
  if (!sub) return;
  await api(`push_subs?endpoint=eq.${encodeURIComponent(sub.endpoint)}`, { method: 'DELETE' }).catch(() => {});
  await sub.unsubscribe().catch(() => {});
}

// Einstellungen + "Tagesziel geschafft" mitteilen (nur wenn sich was geändert hat)
let lastSig = '';
let timer = null;
export function syncPush(state) {
  if (!state.push?.on || pushStatus() !== 'ok' || Notification.permission !== 'granted') return;
  const sig = JSON.stringify([state.push, goalDay(state), new Date().getTimezoneOffset()]);
  if (sig === lastSig) return;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      const sub = await currentSub();
      if (!sub) return;
      await api('push_subs?on_conflict=endpoint', {
        method: 'POST',
        body: row(state, sub, await myId()),
        prefer: 'resolution=merge-duplicates,return=minimal',
      });
      lastSig = sig;
    } catch {
      /* nächstes Mal */
    }
  }, 3000);
}

// Nach einer Reaktion: Besitzer des Fotos benachrichtigen
export function notifyReaction(photoId, name, emoji) {
  callFunction('kora-push', { type: 'reaction', photo_id: photoId, text: `${name} hat mit ${emoji} auf dein Tagesfoto reagiert` }).catch(() => {});
}
