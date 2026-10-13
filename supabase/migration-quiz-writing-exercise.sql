alter table public.module_quizzes
  drop constraint if exists module_quizzes_exercice_type_check;

alter table public.module_quizzes
  add constraint module_quizzes_exercice_type_check
  check (exercice_type in ('schema','affirmations','ordre','association','redaction','choix_multiple'));

comment on column public.module_quizzes.exercice_type is
  'Format de l''exercice: schema, affirmations, ordre, association, redaction ou choix_multiple.';

notify pgrst, 'reload schema';