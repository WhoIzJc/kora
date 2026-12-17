-- Kora – Update 6: Alles sicher aufbewahren
--   • Foto-Sicherung: jedes Foto des Tages verschlüsselt in Supabase Storage (Bucket „kora-backup“).
--     Nur die Geräte des eigenen Profils dürfen es lesen/schreiben (braucht Update 4 + 5).
--   • Geteilte Fotos werden nicht mehr nach 14 Tagen gelöscht (das macht die App, nicht der Server).
--   • Tresor („vault“): Zeitkapsel 2030 und die Rot-Jagd (Foto-Event Januar 2027).
-- Einmal im Supabase-Dashboard unter "SQL Editor" einfügen und auf "Run" klicken. Mehrfach ausführen schadet nicht.
-- Alles wird auf dem Handy verschlüsselt, Supabase sieht nur Datensalat.

-- ---------------------------------------------------------------- Tresor
create table if not exists public.vault (
  id bigint generated always as identity primary key,
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('capsule2030', 'rot2027', 'rot2027v')),
  data text not null,              -- verschlüsselt (Gruppen-Passwort): Name, Text, Bilder
  updated_at timestamptz not null default now(),
  unique (owner, kind)
);
alter table public.vault enable row level security;

-- Bis wann darf was geschrieben werden (deutsche Zeit). Die Zeitkapsel ist danach versiegelt;
-- „geöffnet“ wird sie in der App ab 1.1.2030 (sehen dürfen sie Gruppenmitglieder technisch vorher schon).
create or replace function public.kora_vault_open(p_kind text) returns boolean
language sql stable as $$
  select case p_kind
    when 'capsule2030' then now() < timestamptz '2027-01-01 00:00:00 Europe/Berlin'
    when 'rot2027'     then now() < timestamptz '2027-01-12 00:00:00 Europe/Berlin'
    when 'rot2027v'    then now() >= timestamptz '2027-01-12 00:00:00 Europe/Berlin'
                        and now() < timestamptz '2027-01-15 00:00:00 Europe/Berlin'
    else false end
$$;

drop policy if exists "vault lesen" on public.vault;
create policy "vault lesen" on public.vault for select to authenticated using (true);
drop policy if exists "vault schreiben" on public.vault;
create policy "vault schreiben" on public.vault for insert to authenticated
  with check (owner = auth.uid() and public.kora_vault_open(kind) and length(data) < 3000000);
drop policy if exists "vault aendern" on public.vault;
create policy "vault aendern" on public.vault for update to authenticated
  using (owner = auth.uid())
  with check (owner = auth.uid() and public.kora_vault_open(kind) and length(data) < 3000000);
drop policy if exists "vault loeschen" on public.vault;
create policy "vault loeschen" on public.vault for delete to authenticated
  using (owner = auth.uid() and public.kora_vault_open(kind));

-- ---------------------------------------------------------------- Foto-Sicherung (Storage)
-- Pfad: <profilname>/<JJJJ-MM-TT>  · höchstens 2 MB pro Datei
insert into storage.buckets (id, name, public, file_size_limit)
values ('kora-backup', 'kora-backup', false, 2097152)
on conflict (id) do update set public = false, file_size_limit = 2097152;

drop policy if exists "backup lesen" on storage.objects;
create policy "backup lesen" on storage.objects for select to authenticated
  using (bucket_id = 'kora-backup' and public.kora_is_device((storage.foldername(name))[1], auth.uid()));
drop policy if exists "backup hochladen" on storage.objects;
create policy "backup hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'kora-backup' and public.kora_is_device((storage.foldername(name))[1], auth.uid()));
drop policy if exists "backup ersetzen" on storage.objects;
create policy "backup ersetzen" on storage.objects for update to authenticated
  using (bucket_id = 'kora-backup' and public.kora_is_device((storage.foldername(name))[1], auth.uid()))
  with check (bucket_id = 'kora-backup' and public.kora_is_device((storage.foldername(name))[1], auth.uid()));
drop policy if exists "backup loeschen" on storage.objects;
create policy "backup loeschen" on storage.objects for delete to authenticated
  using (bucket_id = 'kora-backup' and public.kora_is_device((storage.foldername(name))[1], auth.uid()));
