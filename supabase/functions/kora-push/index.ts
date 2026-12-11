// Kora – Push-Benachrichtigungen (Supabase Edge Function "kora-push")
//
// Zwei Aufgaben:
//  1. { type: 'reaction', photo_id, text }  – vom Handy, das reagiert hat (mit dessen Anmelde-Token)
//     → schickt dem Besitzer des Fotos eine Nachricht.
//  2. { type: 'daily' } mit Header x-cron-secret – stündlich vom Zeitplaner (pg_cron)
//     → erinnert alle, bei denen es gerade "ihre" Uhrzeit ist und die ihr Tagesziel noch nicht haben.
//
// Schlüssel liegen in der Tabelle push_config (nur für den Server lesbar), nicht im Code.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const DAILY_TEXTS = [
  'Erreiche heute deine Punkte – sonst ist Kora traurig 🥺',
  'Kora wartet auf dich! Noch ist Zeit für dein Tagesziel 🦘',
  'Hey, dein Kreis ist noch nicht voll … Kora schaut schon ganz traurig 😢',
  'Nur ein paar Quests – dann lächelt Kora wieder 🍓',
];

async function config() {
  const { data } = await db.from('push_config').select('key,value');
  return Object.fromEntries((data || []).map((r) => [r.key, r.value]));
}

const errors: string[] = []; // für die Antwort (Fehlersuche)
async function send(subs: any[], payload: object) {
  let sent = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification(s.sub, JSON.stringify(payload), { TTL: 3600 * 6, urgency: 'high' });
      sent++;
    } catch (err: any) {
      errors.push(`${err?.statusCode || ''} ${String(err?.body || err?.message || err).slice(0, 120)}`.trim());
      // Abo gibt es nicht mehr (App gelöscht / Erlaubnis entzogen) → aufräumen
      if (err?.statusCode === 404 || err?.statusCode === 410) await db.from('push_subs').delete().eq('id', s.id);
    }
  }
  return sent;
}

// Ortszeit des Handys: tz_offset = Minuten wie bei Date.getTimezoneOffset() (Berlin Winter = -60)
function localNow(offset: number) {
  const d = new Date(Date.now() - offset * 60000);
  return { hour: d.getUTCHours(), day: d.toISOString().slice(0, 10) };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const cfg = await config();
  if (!cfg.vapid_public || !cfg.vapid_private) return json({ error: 'not configured' }, 500);
  // Apple verlangt eine echte Kontakt-Adresse (https oder mailto) – die App-Adresse reicht
  webpush.setVapidDetails('https://whoizjc.github.io/kora/', cfg.vapid_public, cfg.vapid_private);
  errors.length = 0;
  const body = await req.json().catch(() => ({}));

  if (body.type === 'daily') {
    if (!cfg.cron_secret || req.headers.get('x-cron-secret') !== cfg.cron_secret) return json({ error: 'forbidden' }, 403);
    const { data: subs } = await db.from('push_subs').select('id,sub,tz_offset,remind_hour,goal_day,daily_sent').eq('daily', true);
    const due = (subs || []).filter((s) => {
      const now = localNow(s.tz_offset ?? -60);
      return now.hour === (s.remind_hour ?? 19) && s.goal_day !== now.day && s.daily_sent !== now.day;
    });
    let sent = 0;
    for (const s of due) {
      const text = DAILY_TEXTS[Math.floor(Math.random() * DAILY_TEXTS.length)];
      sent += await send([s], { title: 'Kora', body: text, url: './', tag: 'kora-daily' });
      await db.from('push_subs').update({ daily_sent: localNow(s.tz_offset ?? -60).day }).eq('id', s.id);
    }
    return json({ due: due.length, sent, errors });
  }

  if (body.type === 'reaction') {
    // Wer ruft? Nur angemeldete Handys aus der App
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: who } = await db.auth.getUser(token);
    if (!who?.user) return json({ error: 'auth' }, 401);
    const photoId = Number(body.photo_id);
    const { data: photo } = await db.from('photos').select('owner').eq('id', photoId).maybeSingle();
    if (!photo || photo.owner === who.user.id) return json({ sent: 0 });
    // Nur wenn wirklich eine Reaktion von diesem Handy existiert (kein Spam ohne Reaktion)
    const { data: r } = await db.from('reactions').select('id').eq('photo_id', photoId).eq('owner', who.user.id).maybeSingle();
    if (!r) return json({ sent: 0 });
    const text = String(body.text || 'Jemand hat auf dein Tagesfoto reagiert').slice(0, 120);
    const { data: subs } = await db.from('push_subs').select('id,sub').eq('owner', photo.owner).eq('reactions', true);
    const sent = await send(subs || [], { title: 'Kora', body: text, url: './#/freunde', tag: `kora-react-${photoId}` });
    return json({ sent, devices: (subs || []).length, errors });
  }

  return json({ error: 'type' }, 400);
});
