-- Secure trainer-owned formation CRUD and expose only their enrolled learners.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, nom, prenom, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'nom',
    new.raw_user_meta_data->>'prenom',
    case
      when new.raw_user_meta_data->>'role' = 'formateur' then 'formateur'::public.user_role
      else 'eleve'::public.user_role
    end
  );
  return new;
end;
$$;

update public.profiles p
set role = 'formateur'::public.user_role
from auth.users u
where p.id = u.id
  and p.role = 'eleve'::public.user_role
  and u.raw_user_meta_data->>'role' = 'formateur';

drop policy if exists "formations: formateur gère les siennes" on public.formations;
create policy "formations: formateur gère les siennes"
  on public.formations for all
  using (
    auth.uid() = formateur_id
    and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
  )
  with check (
    auth.uid() = formateur_id
    and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
  );

create or replace function public.formateur_dashboard_inscriptions()
returns table (
  formation_id uuid,
  formation_titre text,
  eleve_id uuid,
  eleve_prenom text,
  eleve_nom text,
  eleve_email text,
  statut_paiement text,
  progression numeric,
  inscription_date timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    f.id,
    f.titre,
    p.id,
    p.prenom,
    p.nom,
    p.email,
    i.statut_paiement,
    i.progression,
    i.created_at
  from public.formations f
  join public.inscriptions i on i.formation_id = f.id
  join public.profiles p on p.id = i.eleve_id
  where f.formateur_id = auth.uid()
    and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
  order by i.created_at desc;
$$;

revoke all on function public.formateur_dashboard_inscriptions() from public;
revoke all on function public.formateur_dashboard_inscriptions() from anon;
grant execute on function public.formateur_dashboard_inscriptions() to authenticated;

drop policy if exists "modules: formateur gère ses formations" on public.modules;
create policy "modules: formateur gère ses formations"
  on public.modules for all
  using (
    exists (
      select 1 from public.formations f
      where f.id = modules.formation_id
        and f.formateur_id = auth.uid()
        and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
    )
  )
  with check (
    exists (
      select 1 from public.formations f
      where f.id = modules.formation_id
        and f.formateur_id = auth.uid()
        and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
    )
  );

drop policy if exists "chapitres: formateur gère ses formations" on public.chapitres;
create policy "chapitres: formateur gère ses formations"
  on public.chapitres for all
  using (
    exists (
      select 1 from public.modules m
      join public.formations f on f.id = m.formation_id
      where m.id = chapitres.module_id
        and f.formateur_id = auth.uid()
        and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
    )
  )
  with check (
    exists (
      select 1 from public.modules m
      join public.formations f on f.id = m.formation_id
      where m.id = chapitres.module_id
        and f.formateur_id = auth.uid()
        and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
    )
  );

drop policy if exists "leçons: formateur gère ses formations" on public.lecons;
create policy "leçons: formateur gère ses formations"
  on public.lecons for all
  using (
    exists (
      select 1
      from public.chapitres c
      join public.modules m on m.id = c.module_id
      join public.formations f on f.id = m.formation_id
      where c.id = lecons.chapitre_id
        and f.formateur_id = auth.uid()
        and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
    )
  )
  with check (
    exists (
      select 1
      from public.chapitres c
      join public.modules m on m.id = c.module_id
      join public.formations f on f.id = m.formation_id
      where c.id = lecons.chapitre_id
        and f.formateur_id = auth.uid()
        and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
    )
  );
