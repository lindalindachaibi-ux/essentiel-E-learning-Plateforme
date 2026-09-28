-- Ensure the first Nutrition quiz and its three test questions exist.
do $$
declare
  target_formation_id uuid;
  target_course_id uuid;
  target_module_id uuid;
  target_quiz_id uuid;
  target_question_id uuid;
begin
  select id into target_formation_id
  from public.formations
  where slug = 'nutrition-avancee';

  if target_formation_id is null then
    raise exception 'Formation Nutrition introuvable. Exécutez seed-formations.sql avant cette migration.';
  end if;

  insert into public.cours (formation_id, titre, description)
  values (
    target_formation_id,
    'Cours de Nutrition professionnelle',
    'Parcours de démonstration pour apprendre les bases de la nutrition.'
  )
  on conflict (formation_id) do nothing;

  select id into target_course_id
  from public.cours
  where formation_id = target_formation_id;

  insert into public.formation_modules (cours_id, titre, slug, description, position)
  values (
    target_course_id,
    'Les bases de la nutrition professionnelle',
    'bases-nutrition',
    'Les repères essentiels pour comprendre la nutrition.',
    1
  )
  on conflict (cours_id, position) do nothing;

  select id into target_module_id
  from public.formation_modules
  where cours_id = target_course_id
    and position = 1;

  insert into public.module_quizzes (module_id, titre, score_passage)
  values (target_module_id, 'Quiz - Les fondamentaux', 80)
  on conflict (module_id) do nothing;

  select id into target_quiz_id
  from public.module_quizzes
  where module_id = target_module_id;

  insert into public.quiz_questions (quiz_id, question, position)
  values (
    target_quiz_id,
    'Quel est le rôle principal d une alimentation équilibrée ?',
    1
  )
  on conflict (quiz_id, position) do update
  set question = excluded.question
  returning id into target_question_id;

  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (target_question_id, 'Apporter des nutriments variés et adaptés aux besoins', true, 1),
    (target_question_id, 'Supprimer systématiquement une famille alimentaire', false, 2),
    (target_question_id, 'Manger uniquement des produits liquides', false, 3)
  on conflict (question_id, position) do update
  set libelle = excluded.libelle,
      est_correcte = excluded.est_correcte;

  insert into public.quiz_questions (quiz_id, question, position)
  values (
    target_quiz_id,
    'Quel élément aide à analyser une journée alimentaire ?',
    2
  )
  on conflict (quiz_id, position) do update
  set question = excluded.question
  returning id into target_question_id;

  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (target_question_id, 'La diversité des aliments consommés', true, 1),
    (target_question_id, 'La couleur de l assiette uniquement', false, 2),
    (target_question_id, 'Le nombre de publicités vues', false, 3)
  on conflict (question_id, position) do update
  set libelle = excluded.libelle,
      est_correcte = excluded.est_correcte;

  insert into public.quiz_questions (quiz_id, question, position)
  values (
    target_quiz_id,
    'Où la plupart des nutriments sont-ils absorbés après la digestion ?',
    3
  )
  on conflict (quiz_id, position) do update
  set question = excluded.question
  returning id into target_question_id;

  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (target_question_id, 'Dans l intestin grêle', true, 1),
    (target_question_id, 'Dans l œsophage', false, 2),
    (target_question_id, 'Dans l estomac uniquement', false, 3)
  on conflict (question_id, position) do update
  set libelle = excluded.libelle,
      est_correcte = excluded.est_correcte;
end
$$;