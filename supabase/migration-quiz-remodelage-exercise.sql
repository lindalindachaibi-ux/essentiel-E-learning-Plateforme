-- Configure le parcours de cure remodelante et ses zones prioritaires.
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
    where module.position = 6
      and lower(module.titre) like '%remodelage%raffermissement%corporel%'
    order by module.id
  loop
    update public.module_quizzes
    set exercice_image_url = '/exercices/cure-remodelante.svg',
        exercice_champs = jsonb_build_array(
          jsonb_build_object('id', 'remodelage-1', 'libelle', 'Étape 1', 'reponse', 'Échauffement des tissus', 'x', 27.2, 'y', 18),
          jsonb_build_object('id', 'remodelage-2', 'libelle', 'Étape 2', 'reponse', 'Drainage lymphatique', 'x', 72.8, 'y', 18),
          jsonb_build_object('id', 'remodelage-3', 'libelle', 'Étape 3', 'reponse', 'Travail remodelant', 'x', 27.2, 'y', 50),
          jsonb_build_object('id', 'remodelage-4', 'libelle', 'Étape 4', 'reponse', 'Raffermissement', 'x', 72.8, 'y', 50),
          jsonb_build_object('id', 'remodelage-5', 'libelle', 'Étape 5', 'reponse', 'Relaxation finale', 'x', 50, 'y', 82)
        ),
        exercice_type = 'schema',
        exercice_consigne = 'Complétez le parcours en 5 étapes : préparation/échauffement, drainage, travail remodelant, raffermissement, relaxation finale.',
        exercice_items = '[]'::jsonb
    where id = v_quiz_id;

    select id into v_question_id
    from public.quiz_questions
    where quiz_id = v_quiz_id
      and enonce = 'Quelles zones peuvent être ciblées dans une cure remodelante ?';

    if v_question_id is null then
      select coalesce(max(position), 0) + 1 into v_question_position
      from public.quiz_questions
      where quiz_id = v_quiz_id;

      insert into public.quiz_questions (quiz_id, enonce, question, type, explication, position)
      values (
        v_quiz_id,
        'Quelles zones peuvent être ciblées dans une cure remodelante ?',
        'Quelles zones peuvent être ciblées dans une cure remodelante ?',
        'multiple',
        'Les zones possibles sont le ventre, la taille, les hanches, les cuisses, les fessiers et les bras.',
        v_question_position
      )
      returning id into v_question_id;
    else
      update public.quiz_questions
      set type = 'multiple',
          question = 'Quelles zones peuvent être ciblées dans une cure remodelante ?',
          explication = 'Les zones possibles sont le ventre, la taille, les hanches, les cuisses, les fessiers et les bras.'
      where id = v_question_id;
    end if;

    insert into public.quiz_options (question_id, texte, libelle, est_correcte, position)
    values
      (v_question_id, 'Ventre', 'Ventre', true, 1),
      (v_question_id, 'Taille', 'Taille', true, 2),
      (v_question_id, 'Hanches', 'Hanches', true, 3),
      (v_question_id, 'Cuisses', 'Cuisses', true, 4),
      (v_question_id, 'Fessiers', 'Fessiers', true, 5),
      (v_question_id, 'Bras', 'Bras', true, 6)
    on conflict (question_id, position) do update
    set texte = excluded.texte,
        libelle = excluded.libelle,
        est_correcte = excluded.est_correcte;

    delete from public.quiz_options
    where question_id = v_question_id and position > 6;
  end loop;
end
$migration$;

notify pgrst, 'reload schema';