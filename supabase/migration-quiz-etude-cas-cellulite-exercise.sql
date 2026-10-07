-- Déplace l'étude de cas cellulite du quiz vers l'exercice pédagogique du module 10.
do $migration$
declare
  v_quiz_id uuid;
begin
  for v_quiz_id in
    select quiz.id
    from public.module_quizzes as quiz
    join public.formation_modules as module on module.id = quiz.module_id
    where module.position = 10
      and lower(module.titre) like '%pratique professionnelle%études de cas%'
    order by module.id
  loop
    update public.module_quizzes
    set exercice_image_url = '/exercices/etude-cas-cellulite-jambes-lourdes.svg',
        exercice_champs = jsonb_build_array(
          jsonb_build_object('id', 'cas-cellulite-type', 'libelle', 'Type probable', 'reponse', 'Cellulite mixte (rétention + zones fibreuses)', 'x', 76, 'y', 46),
          jsonb_build_object('id', 'cas-cellulite-objectifs', 'libelle', 'Objectifs', 'reponse', 'Stimuler circulation, réduire rétention, améliorer tissus, raffermir', 'x', 76, 'y', 61),
          jsonb_build_object('id', 'cas-cellulite-techniques', 'libelle', '3 techniques', 'reponse', 'Drainage lymphatique + palper-rouler adapté + massage remodelant', 'x', 76, 'y', 76),
          jsonb_build_object('id', 'cas-cellulite-frequence', 'libelle', 'Fréquence', 'reponse', '1 à 3 séances/semaine, cure progressive sur plusieurs semaines', 'x', 76, 'y', 91)
        ),
        exercice_type = 'schema',
        exercice_consigne = 'Étudiez le cas puis complétez les quatre champs avec le type probable, les objectifs, trois techniques et la fréquence de cure.',
        exercice_items = '[]'::jsonb
    where id = v_quiz_id;

    delete from public.quiz_questions
    where quiz_id = v_quiz_id
      and enonce in (
        'Étude de cas : cliente de 35 ans, cellulite cuisses/fessiers, jambes lourdes, activité physique limitée, rétention d’eau et zones fibreuses. Quel type de cellulite est probable ?',
        'Quels sont les objectifs de la prise en charge ?',
        'Quelles trois techniques sont adaptées à ce profil ?',
        'Quelle fréquence de cure est indiquée dans le support ?'
      );
  end loop;
end
$migration$;

notify pgrst, 'reload schema';