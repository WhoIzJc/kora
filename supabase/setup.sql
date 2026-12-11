-- Kora – Scoreboard & geteilte Tagesfotos
-- Einmal im Supabase-Dashboard unter "SQL Editor" einfügen und auf "Run" klicken.
--
-- Alles, was hier gespeichert wird, ist schon auf dem Handy mit dem Gruppen-Passwort
-- verschlüsselt. Supabase (und alle ohne Passwort) sehen nur Datensalat.
-- Jedes Handy darf nur seine eigenen Einträge ändern oder löschen.

create table if not exists public.members (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  data text not null,            -- verschlüsselt: Name, Avatar, Punkte, Level, Serie …
  updated_at timestamptz not null default now()
);

create table if not exists public.photos (
  id bigint generated always as identity primary key,
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  day date not null,
  data text not null,            -- verschlüsselt: Bild + Bildunterschrift
  created_at timestamptz not null default now(),
  unique (owner, day)
);

alter table public.members enable row level security;
alter table public.photos enable row level security;

-- Lesen: jedes angemeldete Handy (ohne Passwort trotzdem unlesbar)
drop policy if exists "members lesen" on public.members;
create policy "members lesen" on public.members for select to authenticated using (true);
drop policy if exists "photos lesen" on public.photos;
create policy "photos lesen" on public.photos for select to authenticated using (true);

-- Schreiben: nur die eigenen Zeilen
drop policy if exists "members eigene" on public.members;
create policy "members eigene" on public.members for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "photos eigene" on public.photos;
create policy "photos eigene" on public.photos for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

-- Platz sparen: Fotos älter als 14 Tage dürfen weg (macht die App beim Hochladen selbst)
create index if not exists photos_day_idx on public.photos (day desc);
