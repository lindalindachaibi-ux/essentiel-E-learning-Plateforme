-- Structure de contenu de démonstration pour Nutrition professionnelle.
-- À exécuter après migration-contenu-formations.sql et seed-formations.sql.
-- Les positions permettent d'ajouter autant de chapitres et de leçons que nécessaire.

do $seed$
declare
  formation_id uuid;
  module_id uuid;
  chapter_record record;
begin
  select id into formation_id
  from public.formations
  where slug = 'nutrition-avancee';

  if formation_id is null then
    raise exception 'La formation nutrition-avancee doit exister avant son contenu.';
  end if;

  delete from public.modules where modules.formation_id = formation_id;

  insert into public.modules (formation_id, titre, description, position)
  values (
    formation_id,
    'Nutrition professionnelle',
    'Un parcours progressif pour comprendre les besoins nutritionnels et construire un accompagnement adapté.',
    1
  )
  returning id into module_id;

  insert into public.chapitres (module_id, titre, description, position) values
    (module_id, 'Fondamentaux de la nutrition', 'Les grands équilibres alimentaires et les repères essentiels.', 1),
    (module_id, 'Besoins et physiologie', 'Comprendre les besoins du corps selon les profils et les situations.', 2),
    (module_id, 'Accompagnement professionnel', 'Adopter une posture éthique et construire des objectifs réalistes.', 3);

  for chapter_record in
    select id, position
    from public.chapitres
    where chapitres.module_id = module_id
    order by position
  loop
    insert into public.lecons (
      chapitre_id, titre, description, contenu, video_url, audio_url, pdf_url,
      duree_minutes, position, is_published
    ) values
      (
        chapter_record.id,
        case chapter_record.position
          when 1 then 'Les bases d une alimentation équilibrée'
          when 2 then 'Les besoins nutritionnels du corps'
          else 'La posture du professionnel'
        end,
        'Une leçon pour poser les notions indispensables du chapitre.',
        'Cette leçon présente les notions clés à retenir et les points à approfondir dans les ressources associées.',
        'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        20,
        1,
        true
      ),
      (
        chapter_record.id,
        case chapter_record.position
          when 1 then 'Mettre les connaissances en pratique'
          when 2 then 'Analyser une situation nutritionnelle'
          else 'Construire un suivi adapté'
        end,
        'Une activité guidée pour appliquer les notions du chapitre.',
        'Utilisez cette leçon pour relire les notions, observer une situation et préparer vos propres notes de suivi.',
        'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        25,
        2,
        true
      );
  end loop;
end
$seed$;
