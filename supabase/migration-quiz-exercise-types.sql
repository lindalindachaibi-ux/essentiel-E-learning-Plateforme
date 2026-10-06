-- Ajoute un format d'exercice par affirmations aux quiz de modules.
-- À exécuter après migration-quiz-schema-exercise.sql.

alter table public.module_quizzes
  add column if not exists exercice_type text not null default 'schema',
  add column if not exists exercice_consigne text not null default '',
  add column if not exists exercice_items jsonb not null default '[]'::jsonb;

do $migration$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.module_quizzes'::regclass
      and conname = 'module_quizzes_exercice_type_check'
  ) then
    alter table public.module_quizzes
      add constraint module_quizzes_exercice_type_check
      check (exercice_type in ('schema', 'affirmations'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.module_quizzes'::regclass
      and conname = 'module_quizzes_exercice_items_array_check'
  ) then
    alter table public.module_quizzes
      add constraint module_quizzes_exercice_items_array_check
      check (jsonb_typeof(exercice_items) = 'array');
  end if;
end
$migration$;

grant select (
  id, module_id, exercice_image_url, exercice_champs,
  exercice_type, exercice_consigne, exercice_items
) on public.module_quizzes to authenticated;
grant update (exercice_type, exercice_consigne, exercice_items)
  on public.module_quizzes to authenticated;

comment on column public.module_quizzes.exercice_type is
  'Format de l’exercice pédagogique associé au quiz: schema ou affirmations.';
comment on column public.module_quizzes.exercice_consigne is
  'Consigne affichée à l’élève pour l’exercice pédagogique.';
comment on column public.module_quizzes.exercice_items is
  'Affirmations de l’exercice et réponse attendue pour chaque affirmation.';

notify pgrst, 'reload schema';
