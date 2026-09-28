-- Ensure lesson 2 exists in chapter 1 of the Nutrition formation.
-- Run after migration-contenu-formations.sql and seed-nutrition-structure.sql.
do $$
declare
  target_chapter_id uuid;
begin
  select c.id
  into target_chapter_id
  from public.chapitres c
  join public.modules m on m.id = c.module_id
  join public.formations f on f.id = m.formation_id
  where f.slug = 'nutrition-avancee'
    and c.position = 1
  limit 1;

  if target_chapter_id is null then
    raise exception 'Le chapitre 1 de la formation nutrition-avancee est introuvable. Exécutez d abord seed-nutrition-structure.sql.';
  end if;

  insert into public.lecons (
    chapitre_id,
    titre,
    description,
    contenu,
    duree_minutes,
    position,
    is_published
  )
  values (
    target_chapter_id,
    'Comprendre la digestion',
    'Découvrez comment le corps transforme les aliments et absorbe les nutriments.',
    $lesson$Comprendre la digestion

  La digestion est l’ensemble des transformations mécaniques et chimiques qui rendent les aliments utilisables par l’organisme. Elle commence dans la bouche et se poursuit tout au long du tube digestif.

  1. Dans la bouche
  La mastication réduit les aliments en petits morceaux et les mélange à la salive. Une enzyme salivaire, l’amylase, commence la dégradation de certains glucides. La déglutition fait ensuite passer le bol alimentaire dans l’œsophage.

  2. Dans l’estomac
  Les contractions gastriques brassent les aliments avec le suc gastrique. L’acidité et les enzymes, dont la pepsine, participent notamment à la digestion des protéines. Le contenu devient progressivement une préparation semi-liquide appelée chyme.

  3. Dans l’intestin grêle
  Le chyme arrive dans le duodénum. La bile, produite par le foie et stockée dans la vésicule biliaire, facilite la digestion des lipides. Le pancréas libère des enzymes qui poursuivent la digestion des glucides, des protéines et des lipides. Les nutriments traversent ensuite la paroi intestinale et rejoignent principalement le sang ou la lymphe.

  4. Dans le gros intestin
  Les résidus non absorbés passent dans le côlon. L’eau et certains sels minéraux y sont récupérés. Le microbiote intestinal transforme une partie des fibres et participe à l’équilibre digestif. Les déchets sont ensuite évacués.

  À retenir
  Les glucides sont transformés en sucres simples, les protéines en acides aminés et les lipides en acides gras et glycérol. Digérer consiste à transformer les aliments; absorber consiste à faire passer les nutriments vers l’organisme.

  Pour vérifier vos acquis, répondez au quiz proposé à la fin du chapitre.$lesson$,
    25,
    2,
    true
  )
  on conflict (chapitre_id, position) do update
  set titre = excluded.titre,
      description = excluded.description,
      contenu = excluded.contenu,
      duree_minutes = excluded.duree_minutes,
      is_published = excluded.is_published;
end
$$;
