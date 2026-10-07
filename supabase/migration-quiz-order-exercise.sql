-- Autorise le format d'exercice qui demande de numéroter des étapes.
alter table public.module_quizzes
  drop constraint if exists module_quizzes_exercice_type_check;

alter table public.module_quizzes
  add constraint module_quizzes_exercice_type_check
  check (exercice_type in ('schema', 'affirmations', 'ordre', 'association'));

update public.module_quizzes as quiz
set exercice_image_url = null,
    exercice_champs = '[]'::jsonb,
    exercice_type = 'ordre',
    exercice_consigne = 'Numérotez de 1 à 5 les étapes de la séance corps.',
    exercice_items = jsonb_build_array(
      jsonb_build_object('id', 'drainage-jambes', 'texte', 'Drainage des jambes', 'reponse', 2),
      jsonb_build_object('id', 'ouverture-ganglionnaire', 'texte', 'Ouverture ganglionnaire', 'reponse', 1),
      jsonb_build_object('id', 'drainage-ventre', 'texte', 'Drainage du ventre', 'reponse', 3),
      jsonb_build_object('id', 'drainage-bras', 'texte', 'Drainage des bras', 'reponse', 4),
      jsonb_build_object('id', 'drainage-dos', 'texte', 'Drainage du dos', 'reponse', 5)
    )
from public.formation_modules as module
where quiz.module_id = module.id
  and module.position = 3
  and lower(module.titre) like '%techniques de drainage corps%';

comment on column public.module_quizzes.exercice_type is
  'Format de l’exercice pédagogique associé au quiz: schema, affirmations, ordre ou association.';

notify pgrst, 'reload schema';