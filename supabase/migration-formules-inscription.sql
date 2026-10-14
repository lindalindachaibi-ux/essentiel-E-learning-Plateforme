alter table public.inscriptions
  add column if not exists formule_choisie text not null default 'initiale',
  add column if not exists prix_choisi numeric(10,2);

update public.inscriptions i
set prix_choisi = f.prix
from public.formations f
where f.id = i.formation_id
  and i.prix_choisi is null;

alter table public.inscriptions
  alter column prix_choisi set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'inscriptions_formule_choisie_check'
      and conrelid = 'public.inscriptions'::regclass
  ) then
    alter table public.inscriptions
      add constraint inscriptions_formule_choisie_check
      check (formule_choisie in ('initiale', 'formule_2', 'formule_3'));
  end if;
end;
$$;

create or replace function public.create_inscription_with_formula(
  p_formation_id uuid,
  p_formule_choisie text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_eleve_id uuid := auth.uid();
  v_prix_base numeric(10,2);
  v_supplement numeric(10,2);
  v_inscription_id uuid;
begin
  if v_eleve_id is null then
    raise exception 'Authentification requise' using errcode = '28000';
  end if;

  select f.prix into v_prix_base
  from public.formations f
  where f.id = p_formation_id;

  if not found then
    raise exception 'Formation introuvable' using errcode = 'P0002';
  end if;

  case p_formule_choisie
    when 'initiale' then v_supplement := 0;
    when 'formule_2' then v_supplement := 200;
    when 'formule_3' then v_supplement := 600;
    else raise exception 'Formule invalide' using errcode = '22023';
  end case;

  insert into public.inscriptions (
    eleve_id,
    formation_id,
    formule_choisie,
    prix_choisi,
    statut_paiement,
    progression
  ) values (
    v_eleve_id,
    p_formation_id,
    p_formule_choisie,
    v_prix_base + v_supplement,
    'en_attente',
    0
  )
  returning id into v_inscription_id;

  return v_inscription_id;
end;
$$;

revoke all on function public.create_inscription_with_formula(uuid, text) from public;
revoke all on function public.create_inscription_with_formula(uuid, text) from anon;
grant execute on function public.create_inscription_with_formula(uuid, text) to authenticated;