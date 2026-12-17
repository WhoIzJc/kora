-- Kora – Update 4: Jedes Profil gibt es nur einmal + Speicherstand in der Cloud
-- Einmal im Supabase-Dashboard unter "SQL Editor" einfügen und auf "Run" klicken.
--
-- profiles       – welcher Name gehört welchem Handy (für alle lesbar, ändern nur über die Funktionen unten)
-- profile_saves  – kompletter Speicherstand, verschlüsselt (nur das Handy, dem das Profil gehört)
--                  data  = mit dem persönlichen Wiederherstellungs-Code verschlüsselt
--                  gdata = mit dem Gruppen-Passwort verschlüsselt (für die Freigabe durch Jesse)
-- profile_codes  – Prüfsumme des Wiederherstellungs-Codes (für Handys unsichtbar)

create table if not exists public.profiles (
  name text primary key check (name = lower(name) and length(name) between 1 and 20),
  owner uuid unique references auth.users on delete set null,
  claimed_at timestamptz
);

create table if not exists public.profile_saves (
  name text primary key references public.profiles (name) on delete cascade,
  data text not null,
  gdata text,
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_codes (
  name text primary key references public.profiles (name) on delete cascade,
  hash text not null,
  tries int not null default 0,
  locked_until timestamptz
);

alter table public.profiles enable row level security;
alter table public.profile_saves enable row level security;
alter table public.profile_codes enable row level security;

-- Welche Profile vergeben sind, darf jedes angemeldete Handy sehen
drop policy if exists "profiles lesen" on public.profiles;
create policy "profiles lesen" on public.profiles for select to authenticated using (true);

-- Speicherstand: nur wem das Profil gerade gehört
drop policy if exists "saves eigene" on public.profile_saves;
create policy "saves eigene" on public.profile_saves for all to authenticated
  using (exists (select 1 from public.profiles p where p.name = profile_saves.name and p.owner = auth.uid()))
  with check (exists (select 1 from public.profiles p where p.name = profile_saves.name and p.owner = auth.uid()));

-- Codes: keine Regeln = für Handys unsichtbar
revoke all on public.profile_codes from anon, authenticated;

-- ---------- Profil beanspruchen ----------
-- 'new'           – war frei, gehört jetzt dir
-- 'mine'          – gehört dir schon
-- 'taken'         – gehört einem anderen Handy (→ Code eingeben)
-- 'released'      – war freigegeben, gehört jetzt dir (ohne Speicherstand)
-- 'released_save' – war freigegeben, gehört jetzt dir, alter Speicherstand liegt bereit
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
  if found_row and cur = me then return 'mine'; end if;
  if found_row and cur is not null then return 'taken'; end if;

  -- Name gewechselt: das alte Profil wird frei (samt Cloud-Stand, der Stand liegt ja auf dem Handy)
  delete from profiles where owner = me and name <> p_name;

  if not found_row then
    insert into profiles (name, owner, claimed_at) values (p_name, me, now());
    insert into profile_codes (name, hash) values (p_name, p_hash);
    return 'new';
  end if;

  update profiles set owner = me, claimed_at = now() where name = p_name;
  insert into profile_codes (name, hash) values (p_name, p_hash)
    on conflict (name) do update set hash = excluded.hash, tries = 0, locked_until = null;
  return case when exists (select 1 from profile_saves where name = p_name) then 'released_save' else 'released' end;
end $$;

-- ---------- Mit Code auf ein neues Handy holen ----------
-- 'ok' | 'wrong' | 'locked' (5 Fehlversuche → 15 Minuten Pause) | 'none'
create or replace function public.kora_recover(p_name text, p_hash text)
returns text language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  c record;
  old uuid;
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
  select owner into old from profiles where name = p_name;
  delete from profiles where owner = me and name <> p_name;
  update profiles set owner = me, claimed_at = now() where name = p_name;
  update profile_codes set tries = 0, locked_until = null where name = p_name;
  -- Alte Scoreboard-Zeile des verlorenen Handys weg (sonst doppelt)
  if old is not null and old <> me then delete from members where id = old; end if;
  return 'ok';
end $$;

-- ---------- Neuen Code setzen (nur für das eigene Profil) ----------
create or replace function public.kora_set_code(p_name text, p_hash text)
returns text language plpgsql security definer set search_path = public as $$
begin
  p_name := lower(trim(p_name));
  if length(coalesce(p_hash, '')) <> 64 then return 'bad'; end if;
  if not exists (select 1 from profiles where name = p_name and owner = auth.uid()) then return 'denied'; end if;
  insert into profile_codes (name, hash) values (p_name, p_hash)
    on conflict (name) do update set hash = excluded.hash, tries = 0, locked_until = null;
  return 'ok';
end $$;

-- ---------- Admin: Profil freigeben (nur wem das Profil "jesse" gehört) ----------
create or replace function public.kora_release(p_name text)
returns text language plpgsql security definer set search_path = public as $$
declare
  old uuid;
begin
  if not exists (select 1 from profiles where name = 'jesse' and owner = auth.uid()) then return 'denied'; end if;
  p_name := lower(trim(p_name));
  if p_name = 'jesse' then return 'self'; end if;
  select owner into old from profiles where name = p_name;
  update profiles set owner = null where name = p_name;
  if old is not null then delete from members where id = old; end if;
  return 'ok';
end $$;

revoke execute on function public.kora_claim(text, text) from public, anon;
revoke execute on function public.kora_recover(text, text) from public, anon;
revoke execute on function public.kora_set_code(text, text) from public, anon;
revoke execute on function public.kora_release(text) from public, anon;
grant execute on function public.kora_claim(text, text) to authenticated;
grant execute on function public.kora_recover(text, text) to authenticated;
grant execute on function public.kora_set_code(text, text) to authenticated;
grant execute on function public.kora_release(text) to authenticated;
