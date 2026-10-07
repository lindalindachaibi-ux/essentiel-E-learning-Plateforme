-- Configure le classement des protocoles post-chirurgie du module 8.
do $migration$
declare
  v_quiz_id uuid;
begin
  for v_quiz_id in
    select quiz.id
    from public.module_quizzes as quiz
    join public.formation_modules as module on module.id = quiz.module_id
    where module.position = 8
      and lower(module.titre) like '%protocoles post-chirurgie esthétique%'
    order by module.id
  loop
    update public.module_quizzes
    set exercice_image_url = '/exercices/protocole-post-chirurgie.svg',
        exercice_champs = jsonb_build_array(
          jsonb_build_object('id', 'protocole-faire-1', 'libelle', 'À FAIRE', 'reponse', 'Lavage des mains', 'x', 26, 'y', 20.4),
          jsonb_build_object('id', 'protocole-faire-2', 'libelle', 'À FAIRE', 'reponse', 'Désinfection', 'x', 26, 'y', 34.9),
          jsonb_build_object('id', 'protocole-faire-3', 'libelle', 'À FAIRE', 'reponse', 'Observation des tissus et rougeurs', 'x', 26, 'y', 49.3),
          jsonb_build_object('id', 'protocole-faire-4', 'libelle', 'À FAIRE', 'reponse', 'Suivi de l’évolution', 'x', 26, 'y', 63.8),
          jsonb_build_object('id', 'protocole-faire-5', 'libelle', 'À FAIRE', 'reponse', 'Respect des recommandations médicales', 'x', 26, 'y', 78.2),
          jsonb_build_object('id', 'protocole-eviter-1', 'libelle', 'À ÉVITER', 'reponse', 'Pression agressive', 'x', 74, 'y', 27.5),
          jsonb_build_object('id', 'protocole-eviter-2', 'libelle', 'À ÉVITER', 'reponse', 'Geste douloureux', 'x', 74, 'y', 43.6),
          jsonb_build_object('id', 'protocole-eviter-3', 'libelle', 'À ÉVITER', 'reponse', 'Mouvement brusque', 'x', 74, 'y', 59.7),
          jsonb_build_object('id', 'protocole-eviter-4', 'libelle', 'À ÉVITER', 'reponse', 'Travail sur une zone inflammée', 'x', 74, 'y', 75.8)
        ),
        exercice_type = 'schema',
        exercice_consigne = 'Classez les cartes dans les deux colonnes : À FAIRE / À ÉVITER.',
        exercice_items = '[]'::jsonb
    where id = v_quiz_id;
  end loop;
end
$migration$;

notify pgrst, 'reload schema';