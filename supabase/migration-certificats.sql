alter table public.formations
  add column if not exists domaine text;

update public.formations
set domaine = 'la nutrition appliquée aux pathologies'
where titre ilike '%nutrition et pathologie%'
  and domaine is null;

create table if not exists public.certificats (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique,
  inscription_id uuid not null unique references public.inscriptions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  formation_id uuid not null references public.formations(id),
  nom_eleve text not null,
  titre_formation text not null,
  domaine text not null,
  delivre_le date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.certificats
  add column if not exists email_sent_at timestamptz;

create or replace function public.mark_certificate_email_sent(p_certificate_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.certificats
  set email_sent_at = now()
  where id = p_certificate_id
    and user_id = auth.uid();
end;
$$;

revoke all on function public.mark_certificate_email_sent(uuid) from public, anon;
grant execute on function public.mark_certificate_email_sent(uuid) to authenticated;

alter table public.certificats enable row level security;

drop policy if exists "eleve lit ses certificats" on public.certificats;
create policy "eleve lit ses certificats" on public.certificats
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "admin lit tous les certificats" on public.certificats;
create policy "admin lit tous les certificats" on public.certificats
  for select to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

grant select on public.certificats to authenticated;

create or replace function public.issue_certificate_for_enrollment(p_inscription_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  enrollment record;
  student_name text;
begin
  select i.id, i.eleve_id, i.formation_id, i.progression, i.statut_paiement,
         f.titre, f.domaine, p.prenom, p.nom
  into enrollment
  from public.inscriptions i
  join public.formations f on f.id = i.formation_id
  join public.profiles p on p.id = i.eleve_id
  where i.id = p_inscription_id;

  if not found
    or enrollment.statut_paiement <> 'reussi'
    or coalesce(enrollment.progression, 0) not between 80 and 100
    or nullif(btrim(enrollment.domaine), '') is null then
    return;
  end if;

  student_name := nullif(
    btrim(concat_ws(' ', nullif(btrim(enrollment.prenom), ''), nullif(btrim(enrollment.nom), ''))),
    ''
  );

  if student_name is null then
    return;
  end if;

  insert into public.certificats (
    numero,
    inscription_id,
    user_id,
    formation_id,
    nom_eleve,
    titre_formation,
    domaine
  )
  values (
    'ESS-' || to_char(current_date, 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
    enrollment.id,
    enrollment.eleve_id,
    enrollment.formation_id,
    student_name,
    enrollment.titre,
    enrollment.domaine
  )
  on conflict (inscription_id) do nothing;
end;
$$;

revoke all on function public.issue_certificate_for_enrollment(uuid) from public, anon, authenticated;

create or replace function public.issue_certificate_after_enrollment_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.issue_certificate_for_enrollment(new.id);
  return new;
end;
$$;

drop trigger if exists issue_certificate_after_enrollment_change on public.inscriptions;
create trigger issue_certificate_after_enrollment_change
  after insert or update on public.inscriptions
  for each row execute function public.issue_certificate_after_enrollment_change();

do $$
declare
  completed_enrollment record;
begin
  for completed_enrollment in
    select i.id
    from public.inscriptions i
    where i.statut_paiement = 'reussi'
      and i.progression between 80 and 100
  loop
    perform public.issue_certificate_for_enrollment(completed_enrollment.id);
  end loop;
end;
$$;