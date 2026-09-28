create table if not exists public.lesson_progress (
  eleve_id uuid not null references public.profiles(id) on delete cascade,
  formation_id uuid not null references public.formations(id) on delete cascade,
  lecon_id uuid not null references public.lecons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (eleve_id, lecon_id)
);

alter table public.lesson_progress enable row level security;

drop policy if exists "lesson_progress: élève lit sa progression" on public.lesson_progress;
create policy "lesson_progress: élève lit sa progression"
  on public.lesson_progress for select
  using (auth.uid() = eleve_id);

create or replace function public.set_lesson_progress(
  p_formation_id uuid,
  p_lecon_id uuid,
  p_completed boolean
)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  total_lessons integer;
  completed_lessons integer;
  calculated_progress numeric(5,2);
begin
  if auth.uid() is null or not exists (
    select 1
    from public.inscriptions i
    join public.modules m on m.formation_id = i.formation_id
    join public.chapitres c on c.module_id = m.id
    join public.lecons l on l.chapitre_id = c.id
    where i.eleve_id = auth.uid()
      and i.formation_id = p_formation_id
      and i.statut_paiement = 'reussi'
      and l.id = p_lecon_id
      and l.is_published = true
  ) then
    raise exception 'Leçon inaccessible.';
  end if;

  if p_completed then
    insert into public.lesson_progress (eleve_id, formation_id, lecon_id)
    values (auth.uid(), p_formation_id, p_lecon_id)
    on conflict (eleve_id, lecon_id) do nothing;
  else
    delete from public.lesson_progress
    where eleve_id = auth.uid()
      and formation_id = p_formation_id
      and lecon_id = p_lecon_id;
  end if;

  select count(*) into total_lessons
  from public.lecons l
  join public.chapitres c on c.id = l.chapitre_id
  join public.modules m on m.id = c.module_id
  where m.formation_id = p_formation_id
    and l.is_published = true;

  select count(*) into completed_lessons
  from public.lesson_progress lp
  join public.lecons l on l.id = lp.lecon_id
  where lp.eleve_id = auth.uid()
    and lp.formation_id = p_formation_id
    and l.is_published = true;

  calculated_progress := case
    when total_lessons = 0 then 0
    else round(completed_lessons * 100.0 / total_lessons, 2)
  end;

  update public.inscriptions
  set progression = calculated_progress
  where eleve_id = auth.uid()
    and formation_id = p_formation_id
    and statut_paiement = 'reussi';

  return calculated_progress;
end;
$$;

revoke all on function public.set_lesson_progress(uuid, uuid, boolean) from public;
grant execute on function public.set_lesson_progress(uuid, uuid, boolean) to authenticated;