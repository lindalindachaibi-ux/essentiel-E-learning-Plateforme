-- Configure l'exercice de prise en charge post-opératoire du module 7.
do $migration$
declare
  v_quiz_id uuid;
begin
  for v_quiz_id in
    select quiz.id
    from public.module_quizzes as quiz
    join public.formation_modules as module on module.id = quiz.module_id
    where module.position = 7
      and lower(module.titre) like '%prise en charge post-opératoire%'
    order by module.id
  loop
    update public.module_quizzes
    set exercice_image_url = null,
        exercice_champs = '[]'::jsonb,
        exercice_type = 'affirmations',
        exercice_consigne = 'Cas : cliente après chirurgie esthétique avec gonflement, ecchymoses et sensibilité. Cochez les éléments à observer avant tout soin et identifiez les gestes inadaptés : CORRECT pour les éléments à observer ou les conduites adaptées, À CORRIGER pour les gestes à éviter.',
        exercice_items = jsonb_build_array(
          jsonb_build_object('id', 'postop-gonflement', 'texte', 'À observer : gonflement', 'reponse', 'correct'),
          jsonb_build_object('id', 'postop-ecchymoses', 'texte', 'À observer : ecchymoses', 'reponse', 'correct'),
          jsonb_build_object('id', 'postop-sensibilite', 'texte', 'À observer : sensibilité', 'reponse', 'correct'),
          jsonb_build_object('id', 'postop-douleur', 'texte', 'À observer : douleur', 'reponse', 'correct'),
          jsonb_build_object('id', 'postop-evolution', 'texte', 'À observer : évolution des tissus', 'reponse', 'correct'),
          jsonb_build_object('id', 'postop-recommandations', 'texte', 'À respecter : recommandations médicales', 'reponse', 'correct'),
          jsonb_build_object('id', 'postop-gestes-adaptes', 'texte', 'Geste adapté : doux, progressif et non douloureux', 'reponse', 'correct'),
          jsonb_build_object('id', 'postop-pression', 'texte', 'À éviter : pression excessive', 'reponse', 'a_corriger'),
          jsonb_build_object('id', 'postop-agressif', 'texte', 'À éviter : geste agressif', 'reponse', 'a_corriger'),
          jsonb_build_object('id', 'postop-zone-inquietante', 'texte', 'À éviter : travail sur une zone inquiétante', 'reponse', 'a_corriger')
        )
    where id = v_quiz_id;
  end loop;
end
$migration$;

notify pgrst, 'reload schema';