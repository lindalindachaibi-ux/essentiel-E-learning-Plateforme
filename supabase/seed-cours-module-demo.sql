-- Démo simple : cours Nutrition -> module -> chapitre -> leçon.
-- À exécuter après migration-contenu-formations.sql et seed-formations.sql.

create table if not exists public.cours (
  id uuid primary key default gen_random_uuid(),
  formation_id uuid not null unique references public.formations(id) on delete cascade,
  titre text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $seed$
declare
  v_formation_id uuid;
  cours_id uuid;
  module_id uuid;
  chapitre_id uuid;
begin
  select id into v_formation_id
  from public.formations
  where slug = 'nutrition-avancee';

  if v_formation_id is null then
    raise exception 'La formation nutrition-avancee est introuvable.';
  end if;

  insert into public.cours (formation_id, titre, description)
  values (
    v_formation_id,
    'Cours de Nutrition professionnelle',
    'Parcours de découverte de la nutrition et de l accompagnement professionnel.'
  )
  on conflict (formation_id) do update set
    titre = excluded.titre,
    description = excluded.description,
    updated_at = now()
  returning id into cours_id;

  delete from public.modules where modules.formation_id = v_formation_id;

  insert into public.modules (formation_id, titre, description, position)
  values (
    v_formation_id,
    'Module 1 - Les fondamentaux de la nutrition',
    'Découvrez les bases d une alimentation équilibrée et les principaux repères nutritionnels.',
    1
  )
  returning id into module_id;

  insert into public.chapitres (module_id, titre, description, position)
  values (
    module_id,
    'Chapitre 1 - Comprendre les bases',
    'Les notions indispensables pour commencer le parcours Nutrition professionnelle.',
    1
  )
  returning id into chapitre_id;

  insert into public.lecons (
    chapitre_id,
    titre,
    description,
    contenu,
    video_url,
    audio_url,
    pdf_url,
    duree_minutes,
    position,
    is_published
  )
  values (
    chapitre_id,
    'Leçon 1 - Une alimentation équilibrée',
    'Les grands principes d une alimentation variée et adaptée aux besoins.',
    'Dans cette leçon, vous découvrez les familles d aliments, la variété alimentaire et l importance de l équilibre au quotidien.\n\nObjectif : savoir identifier les principaux repères d une alimentation équilibrée.',
    'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    20,
    1,
    true
  );
end
$seed$;
