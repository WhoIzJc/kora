-- Kora – Update 2: Reaktionen auf Tagesfotos + Kapseln verschenken/tauschen
-- Einmal im Supabase-Dashboard unter "SQL Editor" einfügen und auf "Run" klicken.
-- Auch hier ist alles auf dem Handy verschlüsselt; Supabase sieht nur Datensalat.

-- Reaktionen: eine pro Person und Foto (ändern = überschreiben)
create table if not exists public.reactions (
  id bigint generated always as identity primary key,
  photo_id bigint not null references public.photos (id) on delete cascade,
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  data text not null,            -- verschlüsselt: Emoji + Name
  created_at timestamptz not null default now(),
  unique (photo_id, owner)
);

alter table public.reactions enable row level security;
drop policy if exists "reactions lesen" on public.reactions;
create policy "reactions lesen" on public.reactions for select to authenticated using (true);
drop policy if exists "reactions eigene" on public.reactions;
create policy "reactions eigene" on public.reactions for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

-- Geschenke & Tauschangebote: nur Absender und Empfänger sehen sie
create table if not exists public.gifts (
  id bigint generated always as identity primary key,
  sender uuid not null default auth.uid() references auth.users on delete cascade,
  recipient uuid not null references auth.users on delete cascade,
  data text not null,            -- verschlüsselt: Art, Kapsel(n), Namen
  created_at timestamptz not null default now()
);

alter table public.gifts enable row level security;
drop policy if exists "gifts sehen" on public.gifts;
create policy "gifts sehen" on public.gifts for select to authenticated
  using (sender = auth.uid() or recipient = auth.uid());
drop policy if exists "gifts senden" on public.gifts;
create policy "gifts senden" on public.gifts for insert to authenticated
  with check (sender = auth.uid());
-- Annehmen / Ablehnen / Zurückziehen = Zeile löschen (beide Seiten dürfen das)
drop policy if exists "gifts loeschen" on public.gifts;
create policy "gifts loeschen" on public.gifts for delete to authenticated
  using (sender = auth.uid() or recipient = auth.uid());

create index if not exists gifts_recipient_idx on public.gifts (recipient);
create index if not exists reactions_photo_idx on public.reactions (photo_id);
