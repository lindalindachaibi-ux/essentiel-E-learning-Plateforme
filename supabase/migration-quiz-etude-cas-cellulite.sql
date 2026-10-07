-- Configure l'étude de cas cellulite du module 10.
do $migration$
declare
  v_quiz_id uuid;
  v_question_id uuid;
  v_question_position integer;
  v_option_position integer;
  v_question jsonb;
  v_option jsonb;
  v_questions jsonb;
begin
  for v_quiz_id in
    select quiz.id
    from public.module_quizzes as quiz
    join public.formation_modules as module on module.id = quiz.module_id
    where module.position = 10
      and lower(module.titre) like '%pratique professionnelle%études de cas%'
    order by module.id
  loop
    v_questions := jsonb_build_array(
      jsonb_build_object(
        'enonce', 'Étude de cas : cliente de 35 ans, cellulite cuisses/fessiers, jambes lourdes, activité physique limitée, rétention d’eau et zones fibreuses. Quel type de cellulite est probable ?',
        'type', 'unique',
        'explication', 'Le profil associe une rétention d’eau à des zones fibreuses : il est compatible avec une cellulite mixte.',
        'options', jsonb_build_array(
          jsonb_build_object('texte', 'Cellulite mixte', 'est_correcte', true),
          jsonb_build_object('texte', 'Cellulite uniquement aqueuse', 'est_correcte', false),
          jsonb_build_object('texte', 'Cellulite uniquement adipeuse', 'est_correcte', false),
          jsonb_build_object('texte', 'Cellulite uniquement fibreuse', 'est_correcte', false)
        )
      ),
      jsonb_build_object(
        'enonce', 'Quels sont les objectifs de la prise en charge ?',
        'type', 'multiple',
        'explication', 'Les objectifs sont de stimuler la circulation, réduire la rétention, améliorer les tissus et raffermir les zones concernées.',
        'options', jsonb_build_array(
          jsonb_build_object('texte', 'Stimuler la circulation', 'est_correcte', true),
          jsonb_build_object('texte', 'Réduire la rétention d’eau', 'est_correcte', true),
          jsonb_build_object('texte', 'Améliorer la qualité des tissus', 'est_correcte', true),
          jsonb_build_object('texte', 'Raffermir les zones concernées', 'est_correcte', true),
          jsonb_build_object('texte', 'Augmenter la rétention d’eau', 'est_correcte', false),
          jsonb_build_object('texte', 'Ignorer l’évolution des tissus', 'est_correcte', false)
        )
      ),
      jsonb_build_object(
        'enonce', 'Quelles trois techniques sont adaptées à ce profil ?',
        'type', 'multiple',
        'explication', 'Le protocole associe drainage lymphatique, palper-rouler adapté et massage remodelant.',
        'options', jsonb_build_array(
          jsonb_build_object('texte', 'Drainage lymphatique', 'est_correcte', true),
          jsonb_build_object('texte', 'Palper-rouler adapté', 'est_correcte', true),
          jsonb_build_object('texte', 'Massage remodelant', 'est_correcte', true),
          jsonb_build_object('texte', 'Pressions douloureuses', 'est_correcte', false),
          jsonb_build_object('texte', 'Manœuvres agressives sans adaptation', 'est_correcte', false)
        )
      ),
      jsonb_build_object(
        'enonce', 'Quelle fréquence de cure est indiquée dans le support ?',
        'type', 'unique',
        'explication', 'Le support recommande 1 à 3 séances par semaine, avec une cure progressive sur plusieurs semaines.',
        'options', jsonb_build_array(
          jsonb_build_object('texte', '1 à 3 séances par semaine, progressivement sur plusieurs semaines', 'est_correcte', true),
          jsonb_build_object('texte', 'Une séance unique', 'est_correcte', false),
          jsonb_build_object('texte', 'Une séance par mois', 'est_correcte', false),
          jsonb_build_object('texte', 'Des séances quotidiennes sans suivi', 'est_correcte', false)
        )
      )
    );

    for v_question in select value from jsonb_array_elements(v_questions)
    loop
      select id into v_question_id
      from public.quiz_questions
      where quiz_id = v_quiz_id
        and enonce = v_question->>'enonce';

      if v_question_id is null then
        select coalesce(max(position), 0) + 1 into v_question_position
        from public.quiz_questions
        where quiz_id = v_quiz_id;

        insert into public.quiz_questions (quiz_id, enonce, question, type, explication, position)
        values (
          v_quiz_id,
          v_question->>'enonce',
          v_question->>'enonce',
          v_question->>'type',
          v_question->>'explication',
          v_question_position
        )
        returning id into v_question_id;
      else
        update public.quiz_questions
        set question = v_question->>'enonce',
            type = v_question->>'type',
            explication = v_question->>'explication'
        where id = v_question_id;
      end if;

      v_option_position := 0;
      for v_option in select value from jsonb_array_elements(v_question->'options')
      loop
        v_option_position := v_option_position + 1;
        insert into public.quiz_options (question_id, texte, libelle, est_correcte, position)
        values (
          v_question_id,
          v_option->>'texte',
          v_option->>'texte',
          (v_option->>'est_correcte')::boolean,
          v_option_position
        )
        on conflict (question_id, position) do update
        set texte = excluded.texte,
            libelle = excluded.libelle,
            est_correcte = excluded.est_correcte;
      end loop;

      delete from public.quiz_options
      where question_id = v_question_id and position > v_option_position;
    end loop;
  end loop;
end
$migration$;

notify pgrst, 'reload schema';