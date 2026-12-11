-- Kora – Update 3: Push-Benachrichtigungen
-- Im SQL Editor ausführen. Die drei Schlüssel unten (<<...>>) NICHT ins Repo schreiben –
-- die echte Version mit Schlüsseln bekommt nur Jesse direkt.

-- Abos der Handys (eins pro Handy/Browser)
create table if not exists public.push_subs (
  id bigint generated always as identity primary key,
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  endpoint text not null unique,
  sub jsonb not null,               -- Push-Adresse des Handys (vom Browser)
  tz_offset int not null default -60,
  remind_hour int not null default 19,
  daily boolean not null default true,
  reactions boolean not null default true,
  goal_day date,                    -- an welchem Tag zuletzt das Tagesziel geschafft wurde (sonst nichts)
  daily_sent date,
  updated_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists "push eigene" on public.push_subs;
create policy "push eigene" on public.push_subs for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

-- Schlüssel: nur für den Server (keine Regeln = für Handys unsichtbar)
create table if not exists public.push_config (key text primary key, value text not null);
alter table public.push_config enable row level security;
insert into public.push_config (key, value) values
  ('vapid_public', '<<VAPID_PUBLIC>>'),
  ('vapid_private', '<<VAPID_PRIVATE>>'),
  ('cron_secret', '<<CRON_SECRET>>')
on conflict (key) do update set value = excluded.value;

-- Stündlicher Zeitplaner → Funktion prüft, wer gerade erinnert werden soll
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule('kora-daily') where exists (select 1 from cron.job where jobname = 'kora-daily');
select cron.schedule('kora-daily', '0 * * * *', $$
  select net.http_post(
    url := 'https://itqyrwzopwdzvzhitmgb.supabase.co/functions/v1/kora-push',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select value from public.push_config where key = 'cron_secret')),
    body := '{"type":"daily"}'::jsonb
  );
$$);
