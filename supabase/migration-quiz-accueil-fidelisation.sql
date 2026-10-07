-- Configure le parcours d'accueil et de fidélisation du module 9.
do $migration$
declare
  v_quiz_id uuid;
  v_question_id uuid;
  v_question_position integer;
begin
  for v_quiz_id in
    select quiz.id
    from public.module_quizzes as quiz
    join public.formation_modules as module on module.id = quiz.module_id
    where module.position = 9
      and lower(module.titre) like '%bien-être%accompagnement cliente%'
    order by module.id
  loop
    update public.module_quizzes
    set exercice_image_url = '/exercices/parcours-accueil-fidelisation.svg',
        exercice_champs = jsonb_build_array(
          jsonb_build_object('id', 'accueil-1', 'libelle', 'Étape 1', 'reponse', 'Accueil professionnel', 'x', 26, 'y', 22),
          jsonb_build_object('id', 'accueil-2', 'libelle', 'Étape 2', 'reponse', 'Bilan esthétique personnalisé', 'x', 74, 'y', 22),
          jsonb_build_object('id', 'accueil-3', 'libelle', 'Étape 3', 'reponse', 'Définition des objectifs', 'x', 74, 'y', 50),
          jsonb_build_object('id', 'accueil-4', 'libelle', 'Étape 4', 'reponse', 'Conseils adaptés', 'x', 26, 'y', 50),
          jsonb_build_object('id', 'accueil-5', 'libelle', 'Étape 5', 'reponse', 'Suivi et motivation', 'x', 26, 'y', 78),
          jsonb_build_object('id', 'accueil-6', 'libelle', 'Étape 6', 'reponse', 'Fidélisation', 'x', 74, 'y', 78)
        ),
        exercice_type = 'schema',
        exercice_consigne = 'Remettez dans l’ordre les étapes du parcours d’accueil et de fidélisation.',
        exercice_items = '[]'::jsonb
    where id = v_quiz_id;

    select id into v_question_id
    from public.quiz_questions
    where quiz_id = v_quiz_id
      and enonce = 'Quelles sont deux qualités relationnelles indispensables ?';

    if v_question_id is null then
      select coalesce(max(position), 0) + 1 into v_question_position
      from public.quiz_questions
      where quiz_id = v_quiz_id;

      insert into public.quiz_questions (quiz_id, enonce, question, type, explication, position)
      values (
        v_quiz_id,
        'Quelles sont deux qualités relationnelles indispensables ?',
        'Quelles sont deux qualités relationnelles indispensables ?',
        'multiple',
        'Le corrigé retient l’écoute, le respect, la bienveillance et le professionnalisme.',
        v_question_position
      )
      returning id into v_question_id;
    else
      update public.quiz_questions
      set type = 'multiple',
          question = 'Quelles sont deux qualités relationnelles indispensables ?',
          explication = 'Le corrigé retient l’écoute, le respect, la bienveillance et le professionnalisme.'
      where id = v_question_id;
    end if;

    insert into public.quiz_options (question_id, texte, libelle, est_correcte, position)
    values
      (v_question_id, 'Écoute et respect', 'Écoute et respect', true, 1),
      (v_question_id, 'Bienveillance et professionnalisme', 'Bienveillance et professionnalisme', true, 2),
      (v_question_id, 'Précipitation et familiarité excessive', 'Précipitation et familiarité excessive', false, 3),
      (v_question_id, 'Jugement et manque d’attention', 'Jugement et manque d’attention', false, 4)
    on conflict (question_id, position) do update
    set texte = excluded.texte,
        libelle = excluded.libelle,
        est_correcte = excluded.est_correcte;

    delete from public.quiz_options
    where question_id = v_question_id and position > 4;
  end loop;
end
$migration$;

notify pgrst, 'reload schema';