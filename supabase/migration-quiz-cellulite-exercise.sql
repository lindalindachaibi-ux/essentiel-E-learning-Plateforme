-- Autorise les exercices d'association et configure le quiz du module 5.
alter table public.module_quizzes
  drop constraint if exists module_quizzes_exercice_type_check;

alter table public.module_quizzes
  add constraint module_quizzes_exercice_type_check
  check (exercice_type in ('schema', 'affirmations', 'ordre', 'association'));

update public.module_quizzes as quiz
set exercice_image_url = null,
    exercice_champs = '[]'::jsonb,
    exercice_type = 'association',
    exercice_consigne = 'Associez les 4 profils aux types : aqueuse, adipeuse, fibreuse, mixte.',
    exercice_items = jsonb_build_array(
      jsonb_build_object('id', 'cellulite-profil-a', 'texte', 'A · Rétention d’eau / jambes lourdes', 'reponse', 'aqueuse'),
      jsonb_build_object('id', 'cellulite-profil-b', 'texte', 'B · Amas graisseux souples', 'reponse', 'adipeuse'),
      jsonb_build_object('id', 'cellulite-profil-c', 'texte', 'C · Tissus durs / parfois douloureux', 'reponse', 'fibreuse'),
      jsonb_build_object('id', 'cellulite-profil-d', 'texte', 'D · Eau + graisse + fibrose', 'reponse', 'mixte')
    )
from public.formation_modules as module
where quiz.module_id = module.id
  and module.position = 5
  and lower(module.titre) like '%massage anti-cellulite%';

comment on column public.module_quizzes.exercice_type is
  'Format de l’exercice pédagogique associé au quiz: schema, affirmations, ordre ou association.';

notify pgrst, 'reload schema';