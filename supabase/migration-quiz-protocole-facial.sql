-- Configure l'exercice de tracé du protocole facial du module 4.
do $migration$
begin
  insert into public.module_quizzes (module_id, titre, score_passage)
  select module.id, 'Quiz - ' || module.titre, 80
  from public.formation_modules as module
  where module.position = 4
    and (lower(module.titre) like '%facial%' or lower(module.titre) like '%visage%')
  on conflict (module_id) do nothing;

  update public.module_quizzes as quiz
  set exercice_image_url = '/exercices/protocole-facial.svg',
      exercice_champs = jsonb_build_array(
        jsonb_build_object('id', 'facial-front', 'libelle', 'Front → ?', 'reponse', 'Tempes', 'x', 50, 'y', 27),
        jsonb_build_object('id', 'facial-joues', 'libelle', 'Joues → ?', 'reponse', 'Zones latérales / ganglionnaires', 'x', 76, 'y', 49),
        jsonb_build_object('id', 'facial-menton', 'libelle', 'Menton / contour bouche → ?', 'reponse', 'Zones cervicales', 'x', 50, 'y', 72),
        jsonb_build_object('id', 'facial-yeux', 'libelle', 'Zone la plus fragile → ?', 'reponse', 'Contour des yeux : pression extrêmement légère', 'x', 24, 'y', 44)
      ),
      exercice_type = 'schema',
      exercice_consigne = 'Sur le visage, associez chaque zone à sa direction de drainage. Identifiez aussi la zone qui nécessite une pression extrêmement légère.',
      exercice_items = '[]'::jsonb
  from public.formation_modules as module
  where quiz.module_id = module.id
    and module.position = 4
    and (lower(module.titre) like '%facial%' or lower(module.titre) like '%visage%');
end
$migration$;

notify pgrst, 'reload schema';