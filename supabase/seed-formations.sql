-- Enregistre les formations de démonstration dans la table existante.
-- À exécuter dans Supabase > SQL Editor après avoir créé un profil formateur ou admin.

do $seed$
declare
  formateur uuid;
begin
  select id into formateur
  from public.profiles
  where role in ('formateur', 'admin')
  order by created_at
  limit 1;

  if formateur is null then
    raise exception 'Créez d abord un profil avec le rôle formateur ou admin.';
  end if;

  insert into public.formations (
    formateur_id, titre, slug, description, prix, image_url, mode, is_published
  ) values
    (
      formateur,
      'Kinésiologie',
      'kinesiologie',
      'Techniques corporelles de bien-être et gestion du stress à intégrer à sa pratique professionnelle.',
      1490,
      'https://essenti-elle.vercel.app/_next/image?url=%2Fkin%C3%A9.jpg&w=640&q=75',
      'en_ligne',
      true
    ),
    (
      formateur,
      'Nutrition professionnelle',
      'nutrition-avancee',
      'Perfectionnement en éducation nutritionnelle et nutrition appliquée aux situations physiologiques et pathologiques.',
      1890,
      'https://essenti-elle.vercel.app/_next/image?url=%2FNutrition%20avanc%C3%A9.png&w=640&q=75',
      'en_ligne',
      true
    ),
    (
      formateur,
      'Ostéopathie',
      'osteopathie',
      'Anatomie fonctionnelle, biomécanique et techniques corporelles pour mieux comprendre le corps humain.',
      1790,
      'https://essenti-elle.vercel.app/_next/image?url=%2Fost%C3%A9opathie-image.jpg&w=640&q=75',
      'en_ligne',
      true
    ),
    (
      formateur,
      'Drainage lymphatique',
      'massage',
      'Techniques manuelles de drainage lymphatique à visée de bien-être et d esthétique.',
      1690,
      'https://essenti-elle.vercel.app/_next/image?url=%2Fmassage%20lymphatique.png&w=640&q=75',
      'en_ligne',
      true
    ),
    (
      formateur,
      'Réflexologie',
      'reflexologie',
      'Techniques de relaxation et stimulation manuelle appliquées au bien-être.',
      1290,
      'https://essenti-elle.vercel.app/_next/image?url=%2Freflexologie.jpg&w=640&q=75',
      'en_ligne',
      true
    )
  on conflict (slug) do update set
    formateur_id = excluded.formateur_id,
    titre = excluded.titre,
    description = excluded.description,
    prix = excluded.prix,
    image_url = excluded.image_url,
    mode = excluded.mode,
    is_published = excluded.is_published,
    updated_at = now();
end
$seed$;
