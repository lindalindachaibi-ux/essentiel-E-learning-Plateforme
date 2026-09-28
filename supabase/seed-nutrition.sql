-- Contenu pédagogique de démonstration pour Nutrition professionnelle.
-- À exécuter après schema.sql et seed-formations.sql.
-- Remplacer ensuite les URLs de démonstration par vos vidéos, audios et PDF.

do $seed$
declare
  formation uuid;
  cours uuid;
  module_id uuid;
  quiz_id uuid;
  question_id uuid;
begin
  select id into formation from public.formations where slug = 'nutrition-avancee';

  if formation is null then
    raise exception 'La formation nutrition-avancee doit être créée avant son contenu.';
  end if;

  delete from public.cours where formation_id = formation;

  insert into public.cours (formation_id, titre, description)
  values (
    formation,
    'Cours de Nutrition professionnelle',
    'Un parcours complet pour comprendre les bases de la nutrition, analyser les besoins et construire un accompagnement professionnel.'
  )
  returning id into cours;

  insert into public.formation_modules (cours_id, titre, slug, description, position)
  values (cours, 'Les bases de la nutrition professionnelle', 'bases-nutrition', 'Comprendre les grands équilibres alimentaires et adopter une méthode d analyse structurée.', 1)
  returning id into module_id;

  insert into public.module_resources (module_id, type, titre, url, position) values
    (module_id, 'video', 'Vidéo - Les fondamentaux', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 1),
    (module_id, 'audio', 'Audio - Les repères essentiels', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 2),
    (module_id, 'pdf', 'PDF - Fiche mémo des fondamentaux', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 3);

  insert into public.module_quizzes (module_id, titre, score_passage) values (module_id, 'Quiz - Les fondamentaux', 80) returning id into quiz_id;
  insert into public.quiz_questions (quiz_id, question, position) values (quiz_id, 'Quel est le rôle principal d une alimentation équilibrée ?', 1) returning id into question_id;
  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (question_id, 'Apporter des nutriments variés et adaptés aux besoins', true, 1),
    (question_id, 'Supprimer systématiquement une famille alimentaire', false, 2),
    (question_id, 'Manger uniquement des produits liquides', false, 3);
  insert into public.quiz_questions (quiz_id, question, position) values (quiz_id, 'Quel élément aide à analyser une journée alimentaire ?', 2) returning id into question_id;
  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (question_id, 'La diversité des aliments consommés', true, 1),
    (question_id, 'La couleur de l assiette uniquement', false, 2),
    (question_id, 'Le nombre de publicités vues', false, 3);
  insert into public.quiz_questions (quiz_id, question, position)
  values (quiz_id, 'Où la plupart des nutriments sont-ils absorbés après la digestion ?', 3)
  returning id into question_id;
  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (question_id, 'Dans l intestin grêle', true, 1),
    (question_id, 'Dans l œsophage', false, 2),
    (question_id, 'Dans l estomac uniquement', false, 3);

  insert into public.formation_modules (cours_id, titre, slug, description, position)
  values (cours, 'Physiologie et besoins nutritionnels', 'physiologie-besoins', 'Relier les besoins nutritionnels aux grandes fonctions de l organisme et aux différents profils.', 2)
  returning id into module_id;

  insert into public.module_resources (module_id, type, titre, url, position) values
    (module_id, 'video', 'Vidéo - Besoins nutritionnels', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 1),
    (module_id, 'audio', 'Audio - Comprendre les besoins du corps', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 2),
    (module_id, 'pdf', 'PDF - Tableau des besoins nutritionnels', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 3);

  insert into public.module_quizzes (module_id, titre, score_passage) values (module_id, 'Quiz - Besoins nutritionnels', 80) returning id into quiz_id;
  insert into public.quiz_questions (quiz_id, question, position) values (quiz_id, 'Pourquoi les besoins nutritionnels varient-ils selon les personnes ?', 1) returning id into question_id;
  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (question_id, 'Parce qu ils dépendent notamment de l âge, de l activité et de l état de santé', true, 1),
    (question_id, 'Parce qu ils sont identiques pour tout le monde', false, 2),
    (question_id, 'Parce qu ils dépendent uniquement de la météo', false, 3);
  insert into public.quiz_questions (quiz_id, question, position) values (quiz_id, 'Quel est un macronutriment ?', 2) returning id into question_id;
  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (question_id, 'Les protéines', true, 1),
    (question_id, 'Une vitamine', false, 2),
    (question_id, 'Un oligo-élément', false, 3);

  insert into public.formation_modules (cours_id, titre, slug, description, position)
  values (cours, 'Nutrition appliquée aux situations courantes', 'nutrition-appliquee', 'Adapter son analyse à la prévention, aux habitudes de vie et aux situations physiologiques courantes.', 3)
  returning id into module_id;

  insert into public.module_resources (module_id, type, titre, url, position) values
    (module_id, 'video', 'Vidéo - Construire une analyse alimentaire', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 1),
    (module_id, 'audio', 'Audio - Écoute et accompagnement', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 2),
    (module_id, 'pdf', 'PDF - Grille d analyse pratique', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 3);

  insert into public.module_quizzes (module_id, titre, score_passage) values (module_id, 'Quiz - Nutrition appliquée', 80) returning id into quiz_id;
  insert into public.quiz_questions (quiz_id, question, position) values (quiz_id, 'Quelle est la première étape d un accompagnement nutritionnel ?', 1) returning id into question_id;
  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (question_id, 'Écouter la personne et recueillir son contexte', true, 1),
    (question_id, 'Imposer un menu sans échange', false, 2),
    (question_id, 'Commencer par un objectif irréaliste', false, 3);
  insert into public.quiz_questions (quiz_id, question, position) values (quiz_id, 'Une recommandation pertinente doit être...', 2) returning id into question_id;
  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (question_id, 'Progressive et adaptée à la situation', true, 1),
    (question_id, 'La même pour chaque personne', false, 2),
    (question_id, 'Impossible à mesurer', false, 3);

  insert into public.formation_modules (cours_id, titre, slug, description, position)
  values (cours, 'Construire un accompagnement professionnel', 'accompagnement-professionnel', 'Savoir fixer des objectifs réalistes, suivre les progrès et orienter lorsque la situation dépasse son champ de compétence.', 4)
  returning id into module_id;

  insert into public.module_resources (module_id, type, titre, url, position) values
    (module_id, 'video', 'Vidéo - Posture professionnelle', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 1),
    (module_id, 'audio', 'Audio - Entretien et motivation', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 2),
    (module_id, 'pdf', 'PDF - Checklist de suivi', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 3);

  insert into public.module_quizzes (module_id, titre, score_passage) values (module_id, 'Quiz - Accompagnement professionnel', 80) returning id into quiz_id;
  insert into public.quiz_questions (quiz_id, question, position) values (quiz_id, 'Quand faut-il orienter une personne vers un professionnel de santé ?', 1) returning id into question_id;
  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (question_id, 'Lorsque la situation dépasse son champ de compétence', true, 1),
    (question_id, 'Jamais, quelle que soit la situation', false, 2),
    (question_id, 'Uniquement si la personne le demande après le suivi', false, 3);
  insert into public.quiz_questions (quiz_id, question, position) values (quiz_id, 'Un bon objectif de suivi est...', 2) returning id into question_id;
  insert into public.quiz_options (question_id, libelle, est_correcte, position) values
    (question_id, 'Clair, progressif et réévaluable', true, 1),
    (question_id, 'Vague et identique pour tous', false, 2),
    (question_id, 'Fixé sans l accord de la personne', false, 3);
end
$seed$;
