-- Update 7: Fristen gelten bis Mitternacht in Florida (Henna & Elli, Eastern Time = 6 Std. hinter Deutschland).
-- Die App selbst rechnet nach der Uhr des Handys – der Server lässt Schreiben jetzt so lange zu,
-- bis auch in Florida der letzte Tag vorbei ist. Das Abstimmen öffnet weiterhin ab deutscher Mitternacht.
-- Einmal im Supabase SQL-Editor ausführen.
create or replace function public.kora_vault_open(p_kind text) returns boolean
language sql stable as $$
  select case p_kind
    when 'capsule2030' then now() < timestamptz '2027-01-01 00:00:00 America/New_York'
    when 'rot2027'     then now() < timestamptz '2027-01-12 00:00:00 America/New_York'
    when 'rot2027v'    then now() >= timestamptz '2027-01-12 00:00:00 Europe/Berlin'
                        and now() < timestamptz '2027-01-15 00:00:00 America/New_York'
    else false end
$$;
