-- Kora – Update 5: Ein Profil auf mehreren Geräten (z. B. Handy + PC), Stand wird abgeglichen
-- Voraussetzung: update-4-profile.sql ist schon gelaufen.
-- Einmal im Supabase-Dashboard unter "SQL Editor" einfügen und auf "Run" klicken.
--
-- profile_devices – welche Geräte zu einem Profil gehören (das erste bleibt profiles.owner)
-- profile_saves   – bekommt eine Versionsnummer (rev). Geschrieben wird nur noch über kora_save:
--                   wer mit einer veralteten Version speichert, bekommt 'stale' und gleicht erst ab.

create table if not exists public.profile_devices (
  name text not null references public.profiles (name) on delete cascade,
  uid uuid not null unique references auth.users on delete cascade, -- ein Gerät = ein Profil
  label text,
  added_at timestamptz not null default now(),
  seen_at timestamptz,
  primary key (name, uid)
);
alter table public.profile_devices enable row level security;
drop policy if exists "devices lesen" on public.profile_devices;
create policy "devices lesen" on public.profile_devices for select to authenticated using (true);

-- Bisherige Besitzer sind ihr erstes Gerät
insert into public.profile_devices (name, uid, added_at)
  select name, owner, coalesce(claimed_at, now()) from public.profiles where owner is not null
  on conflict do nothing;

alter table public.profile_saves add column if not exists rev bigint not null default 0;

create or replace function public.kora_is_device(p_name text, p_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profile_devices where name = p_name and uid = p_uid)
$$;

-- Speicherstand: lesen darf jedes Gerät des Profils, schreiben nur über kora_save
drop policy if exists "saves eigene" on public.profile_saves;
drop policy if exists "saves lesen" on public.profile_saves;
create policy "saves lesen" on public.profile_saves for select to authenticated
  using (public.kora_is_device(name, auth.uid()));

-- Ein Gerät verlässt sein bisheriges Profil (bevor es ein anderes nimmt).
-- War es das einzige Gerät, wird das Profil frei (samt Cloud-Stand, wie bisher).
create or replace function public.kora_leave_other(me uuid, keep text)
returns void language plpgsql security definer set search_path = public as $$
declare
  r record;
  nxt uuid;
begin
  for r in select name from profile_devices where uid = me and name <> keep loop
    delete from profile_devices where name = r.name and uid = me;
    select uid into nxt from profile_devices where name = r.name order by added_at limit 1;
    if nxt is null then
      delete from profiles where name = r.name;
    else
      update profiles set owner = nxt where name = r.name and owner = me;
    end if;
  end loop;
  -- Altfall: Besitzer ohne Geräte-Eintrag
  delete from profiles p where p.owner = me and p.name <> keep
    and not exists (select 1 from profile_devices d where d.name = p.name);
end $$;

-- ---------- Profil beanspruchen ----------
create or replace function public.kora_claim(p_name text, p_hash text)
returns text language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  cur uuid;
  found_row boolean := false;
begin
  if me is null then return 'auth'; end if;
  p_name := lower(trim(p_name));
  if p_name = '' or length(p_name) > 20 or length(coalesce(p_hash, '')) <> 64 then return 'bad'; end if;

  select owner into cur from profiles where name = p_name for update;
  found_row := found;
  if found_row and (cur = me or kora_is_device(p_name, me)) then return 'mine'; end if;
  if found_row and cur is not null then return 'taken'; end if;

  perform kora_leave_other(me, p_name);

  if not found_row then
    insert into profiles (name, owner, claimed_at) values (p_name, me, now());
    insert into profile_codes (name, hash) values (p_name, p_hash);
    insert into profile_devices (name, uid) values (p_name, me);
    return 'new';
  end if;

  update profiles set owner = me, claimed_at = now() where name = p_name;
  delete from profile_devices where name = p_name;
  insert into profile_devices (name, uid) values (p_name, me);
  insert into profile_codes (name, hash) values (p_name, p_hash)
    on conflict (name) do update set hash = excluded.hash, tries = 0, locked_until = null;
  return case when exists (select 1 from profile_saves where name = p_name) then 'released_save' else 'released' end;
end $$;

-- ---------- Mit Code ein weiteres Gerät verbinden ----------
-- 'ok' | 'wrong' | 'locked' (5 Fehlversuche → 15 Minuten Pause) | 'none'
-- Das andere Gerät bleibt verbunden (Handy verloren? → in den Einstellungen entfernen).
create or replace function public.kora_recover(p_name text, p_hash text)
returns text language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  c record;
begin
  if me is null then return 'auth'; end if;
  p_name := lower(trim(p_name));
  select * into c from profile_codes where name = p_name for update;
  if not found then return 'none'; end if;
  if c.locked_until is not null and c.locked_until > now() then return 'locked'; end if;
  if c.hash <> coalesce(p_hash, '') then
    update profile_codes
      set tries = case when tries + 1 >= 5 then 0 else tries + 1 end,
          locked_until = case when tries + 1 >= 5 then now() + interval '15 minutes' else locked_until end
      where name = p_name;
    return 'wrong';
  end if;
  perform kora_leave_other(me, p_name);
  insert into profile_devices (name, uid) values (p_name, me) on conflict do nothing;
  update profiles set owner = me, claimed_at = now() where name = p_name and owner is null;
  update profile_codes set tries = 0, locked_until = null where name = p_name;
  return 'ok';
end $$;

-- ---------- Neuen Code setzen (jedes Gerät des Profils) ----------
create or replace function public.kora_set_code(p_name text, p_hash text)
returns text language plpgsql security definer set search_path = public as $$
begin
  p_name := lower(trim(p_name));
  if length(coalesce(p_hash, '')) <> 64 then return 'bad'; end if;
  if not kora_is_device(p_name, auth.uid()) then return 'denied'; end if;
  insert into profile_codes (name, hash) values (p_name, p_hash)
    on conflict (name) do update set hash = excluded.hash, tries = 0, locked_until = null;
  return 'ok';
end $$;

-- ---------- Stand speichern (mit Versionsprüfung) ----------
-- Gibt die neue Versionsnummer zurück – oder 'stale' (jemand war schneller → erst abgleichen)
create or replace function public.kora_save(p_name text, p_data text, p_gdata text, p_rev bigint)
returns text language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  cur bigint;
begin
  if me is null then return 'auth'; end if;
  p_name := lower(trim(p_name));
  if not kora_is_device(p_name, me) then return 'denied'; end if;
  if p_data is null or length(p_data) > 4000000 or length(coalesce(p_gdata, '')) > 4000000 then return 'bad'; end if;
  select rev into cur from profile_saves where name = p_name for update;
  if found then
    if cur <> coalesce(p_rev, -1) then return 'stale'; end if;
    update profile_saves set data = p_data, gdata = coalesce(p_gdata, gdata), rev = cur + 1, updated_at = now()
      where name = p_name;
    cur := cur + 1;
  else
    insert into profile_saves (name, data, gdata, rev, updated_at) values (p_name, p_data, p_gdata, 1, now());
    cur := 1;
  end if;
  update profile_devices set seen_at = now() where name = p_name and uid = me;
  return cur::text;
end $$;

-- ---------- Geräte anzeigen / benennen / entfernen ----------
create or replace function public.kora_devices(p_name text)
returns table (uid uuid, label text, added_at timestamptz, seen_at timestamptz, me boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  p_name := lower(trim(p_name));
  if not kora_is_device(p_name, auth.uid()) then return; end if;
  return query select d.uid, d.label, d.added_at, d.seen_at, d.uid = auth.uid()
    from profile_devices d where d.name = p_name order by d.added_at;
end $$;

create or replace function public.kora_device_label(p_label text)
returns text language plpgsql security definer set search_path = public as $$
begin
  update profile_devices set label = left(coalesce(p_label, ''), 30), seen_at = now() where uid = auth.uid();
  return 'ok';
end $$;

-- Anderes Gerät rauswerfen (z. B. verlorenes Handy). Nur Geräte desselben Profils, nicht sich selbst.
create or replace function public.kora_unlink(p_name text, p_uid uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  p_name := lower(trim(p_name));
  if not kora_is_device(p_name, me) then return 'denied'; end if;
  if p_uid = me then return 'self'; end if;
  delete from profile_devices where name = p_name and uid = p_uid;
  if not found then return 'none'; end if;
  update profiles set owner = me where name = p_name and owner = p_uid;
  delete from members where id = p_uid;
  return 'ok';
end $$;

-- ---------- Admin: Profil freigeben (jedes Gerät von "jesse") ----------
create or replace function public.kora_release(p_name text)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not kora_is_device('jesse', auth.uid()) then return 'denied'; end if;
  p_name := lower(trim(p_name));
  if p_name = 'jesse' then return 'self'; end if;
  delete from members where id in (select uid from profile_devices where name = p_name);
  delete from members where id = (select owner from profiles where name = p_name);
  delete from profile_devices where name = p_name;
  update profiles set owner = null where name = p_name;
  return 'ok';
end $$;

-- ---------- Geschenke: kommen auf allen Geräten derselben Person an ----------
create or replace function public.kora_same_person(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select a = b or exists (
    select 1 from profile_devices d1 join profile_devices d2 on d1.name = d2.name
    where d1.uid = a and d2.uid = b)
$$;

drop policy if exists "gifts sehen" on public.gifts;
create policy "gifts sehen" on public.gifts for select to authenticated
  using (public.kora_same_person(sender, auth.uid()) or public.kora_same_person(recipient, auth.uid()));
drop policy if exists "gifts loeschen" on public.gifts;
create policy "gifts loeschen" on public.gifts for delete to authenticated
  using (public.kora_same_person(sender, auth.uid()) or public.kora_same_person(recipient, auth.uid()));

revoke execute on function public.kora_same_person(uuid, uuid) from public, anon;
grant execute on function public.kora_same_person(uuid, uuid) to authenticated;
revoke execute on function public.kora_is_device(text, uuid) from public, anon;
revoke execute on function public.kora_leave_other(uuid, text) from public, anon, authenticated;
revoke execute on function public.kora_save(text, text, text, bigint) from public, anon;
revoke execute on function public.kora_devices(text) from public, anon;
revoke execute on function public.kora_device_label(text) from public, anon;
revoke execute on function public.kora_unlink(text, uuid) from public, anon;
revoke execute on function public.kora_claim(text, text) from public, anon;
revoke execute on function public.kora_recover(text, text) from public, anon;
revoke execute on function public.kora_set_code(text, text) from public, anon;
revoke execute on function public.kora_release(text) from public, anon;
grant execute on function public.kora_is_device(text, uuid) to authenticated;
grant execute on function public.kora_save(text, text, text, bigint) to authenticated;
grant execute on function public.kora_devices(text) to authenticated;
grant execute on function public.kora_device_label(text) to authenticated;
grant execute on function public.kora_unlink(text, uuid) to authenticated;
grant execute on function public.kora_claim(text, text) to authenticated;
grant execute on function public.kora_recover(text, text) to authenticated;
grant execute on function public.kora_set_code(text, text) to authenticated;
grant execute on function public.kora_release(text) to authenticated;
