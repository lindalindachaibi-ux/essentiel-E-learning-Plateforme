-- Ajoute un exercice sur image à chaque quiz de module.
-- Les réponses sont accessibles uniquement aux utilisateurs autorisés par les politiques du quiz.

alter table public.module_quizzes
  add column if not exists exercice_image_url text,
  add column if not exists exercice_champs jsonb not null default '[]'::jsonb;

do $migration$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.module_quizzes'::regclass
      and conname = 'module_quizzes_exercice_champs_array_check'
  ) then
    alter table public.module_quizzes
      add constraint module_quizzes_exercice_champs_array_check
      check (jsonb_typeof(exercice_champs) = 'array');
  end if;
end
$migration$;

grant select (id, module_id, exercice_image_url, exercice_champs)
  on public.module_quizzes to authenticated;
grant update (exercice_image_url, exercice_champs)
  on public.module_quizzes to authenticated;

comment on column public.module_quizzes.exercice_image_url is
  'Image de schéma utilisée par l’exercice associé au quiz.';
comment on column public.module_quizzes.exercice_champs is
  'Champs du schéma: identifiant, libellé, réponse correcte et coordonnées en pourcentage.';

notify pgrst, 'reload schema';
