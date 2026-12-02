-- À exécuter dans l'éditeur SQL Supabase après les migrations des quiz.
-- Cette fonction et ces politiques utilisent les tables existantes :
-- aucune table n'est créée.

create or replace function public.admin_dashboard_quiz_scores()
returns table (
  formation_id uuid,
  eleve_id uuid,
  score_moyen numeric,
  nombre_tentatives bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.formation_id,
    attempt.eleve_id,
    avg(attempt.score)::numeric,
    count(attempt.id)::bigint
  from public.quiz_attempts attempt
  join public.module_quizzes quiz on quiz.id = attempt.quiz_id
  join public.formation_modules course_module on course_module.id = quiz.module_id
  join public.cours c on c.id = course_module.cours_id
  where exists (
    select 1
    from public.profiles administrator
    where administrator.id = auth.uid()
      and administrator.role = 'admin'::public.user_role
  )
  group by c.formation_id, attempt.eleve_id;
$$;

revoke all on function public.admin_dashboard_quiz_scores() from public, anon;
grant execute on function public.admin_dashboard_quiz_scores() to authenticated;

comment on function public.admin_dashboard_quiz_scores() is
  'Returns quiz score averages grouped by learner and formation to administrators only.';

drop policy if exists "modules: admin gère toutes les formations" on public.modules;
create policy "modules: admin gère toutes les formations"
  on public.modules for all
  using (public.current_role() = 'admin'::public.user_role)
  with check (public.current_role() = 'admin'::public.user_role);

drop policy if exists "chapitres: admin gère toutes les formations" on public.chapitres;
create policy "chapitres: admin gère toutes les formations"
  on public.chapitres for all
  using (public.current_role() = 'admin'::public.user_role)
  with check (public.current_role() = 'admin'::public.user_role);

drop policy if exists "leçons: admin gère toutes les formations" on public.lecons;
create policy "leçons: admin gère toutes les formations"
  on public.lecons for all
  using (public.current_role() = 'admin'::public.user_role)
  with check (public.current_role() = 'admin'::public.user_role);

notify pgrst, 'reload schema';
