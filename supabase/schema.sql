-- ============================================================
-- Essenti'Elle LMS — Étape 1 : rôles, auth, sécurité, catalogue
-- À exécuter dans l'éditeur SQL de Supabase
-- ============================================================

-- 1. Rôle utilisateur -------------------------------------------------
create type public.user_role as enum ('eleve', 'formateur', 'admin');

-- 2. Table profiles -----------------------------------------------------
-- Étend auth.users (géré par Supabase Auth) avec les infos métier.
-- Un trigger crée automatiquement le profil à l'inscription.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'eleve',
  nom text,
  prenom text,
  email text not null,
  telephone text,
  photo_url text,
  bio text,                 -- utilisé pour les formateurs
  is_blocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Trigger : créer un profil automatiquement à l'inscription ---------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, nom, prenom)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'nom',
    new.raw_user_meta_data->>'prenom'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Table formations (catalogue) ---------------------------------------
create table public.formations (
  id uuid primary key default gen_random_uuid(),
  formateur_id uuid not null references public.profiles(id),
  titre text not null,
  slug text not null unique,
  description text,
  programme text,
  prix numeric(10,2) not null,
  image_url text,
  mode text not null default 'en_ligne' check (mode in ('en_ligne', 'hybride')),
  score_passage integer not null default 80, -- % requis pour valider un quiz
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Table inscriptions (pour savoir qui a payé / accès débloqué) -------
create table public.inscriptions (
  id uuid primary key default gen_random_uuid(),
  eleve_id uuid not null references public.profiles(id),
  formation_id uuid not null references public.formations(id),
  formule_choisie text not null default 'initiale'
    check (formule_choisie in ('initiale', 'formule_2', 'formule_3')),
  prix_choisi numeric(10,2) not null,
  statut_paiement text not null default 'en_attente'
    check (statut_paiement in ('en_attente', 'reussi', 'echoue', 'rembourse')),
  progression numeric(5,2) not null default 0, -- % de progression
  created_at timestamptz not null default now(),
  unique (eleve_id, formation_id)
);

-- 6. Contenu pédagogique -----------------------------------------------
create table public.cours (
  id uuid primary key default gen_random_uuid(),
  formation_id uuid not null references public.formations(id) on delete cascade,
  titre text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.formation_modules (
  id uuid primary key default gen_random_uuid(),
  cours_id uuid not null references public.cours(id) on delete cascade,
  titre text not null,
  slug text not null,
  description text,
  position integer not null default 1,
  unique (cours_id, slug),
  unique (cours_id, position)
);

create table public.module_resources (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.formation_modules(id) on delete cascade,
  type text not null check (type in ('video', 'audio', 'pdf')),
  titre text not null,
  url text not null,
  position integer not null default 1,
  unique (module_id, position)
);

create table public.module_quizzes (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null unique references public.formation_modules(id) on delete cascade,
  titre text not null,
  score_passage integer not null default 80
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.module_quizzes(id) on delete cascade,
  question text not null,
  position integer not null default 1,
  unique (quiz_id, position)
);

create table public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  libelle text not null,
  est_correcte boolean not null default false,
  position integer not null default 1,
  unique (question_id, position)
);

-- 7. Structure détaillée des formations -------------------------------
-- Une formation possède un module de parcours, organisé en chapitres et leçons.
-- Les positions restent libres pour permettre d'ajouter ou réordonner du contenu.
create table public.modules (
  id uuid primary key default gen_random_uuid(),
  formation_id uuid not null unique references public.formations(id) on delete cascade,
  titre text not null,
  description text,
  image_url text,
  video_url text,
  audio_url text,
  position integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.chapitres (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  titre text not null,
  description text,
  image_url text,
  video_url text,
  audio_url text,
  position integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, position)
);

create table public.lecons (
  id uuid primary key default gen_random_uuid(),
  chapitre_id uuid not null references public.chapitres(id) on delete cascade,
  titre text not null,
  description text,
  contenu text,
  image_url text,
  video_url text,
  audio_url text,
  pdf_url text,
  duree_minutes integer,
  position integer not null default 1,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (chapitre_id, position)
);

-- ============================================================
-- SÉCURITÉ — Row Level Security (RLS)
-- ============================================================

alter table public.profiles enable row level security;
alter table public.formations enable row level security;
alter table public.inscriptions enable row level security;
alter table public.cours enable row level security;
alter table public.formation_modules enable row level security;
alter table public.module_resources enable row level security;
alter table public.module_quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;
alter table public.modules enable row level security;
alter table public.chapitres enable row level security;
alter table public.lecons enable row level security;

-- Fonction utilitaire : le rôle de l'utilisateur connecté
create or replace function public.current_role()
returns public.user_role
language sql stable
security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- --- profiles -----------------------------------------------------
-- Chacun peut lire et modifier SON PROPRE profil
create policy "profiles: lecture de son propre profil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: modification de son propre profil"
  on public.profiles for update
  using (auth.uid() = id);

-- L'admin peut tout lire et tout modifier (gestion des utilisateurs)
create policy "profiles: admin lecture totale"
  on public.profiles for select
  using (public.current_role() = 'admin');

create policy "profiles: admin modification totale"
  on public.profiles for update
  using (public.current_role() = 'admin');

-- --- formations -----------------------------------------------------
-- Le catalogue publié est visible par tout le monde (même sans compte)
create policy "formations: catalogue public"
  on public.formations for select
  using (is_published = true);

-- Le formateur voit et gère SES formations (publiées ou non)
create policy "formations: formateur gère les siennes"
  on public.formations for all
  using (auth.uid() = formateur_id)
  with check (auth.uid() = formateur_id);

-- L'admin voit et gère toutes les formations (modération)
create policy "formations: admin gère tout"
  on public.formations for all
  using (public.current_role() = 'admin');

-- --- inscriptions -----------------------------------------------------
-- L'élève peut créer sa demande, toujours en attente de paiement.
create policy "inscriptions: eleve crée la sienne"
  on public.inscriptions for insert
  with check (
    auth.uid() = eleve_id
    and statut_paiement = 'en_attente'
    and progression = 0
  );

-- L'élève voit ses propres inscriptions
create policy "inscriptions: eleve voit les siennes"
  on public.inscriptions for select
  using (auth.uid() = eleve_id);

-- Le formateur voit les inscriptions à ses formations (suivi des élèves)
create policy "inscriptions: formateur voit ses eleves"
  on public.inscriptions for select
  using (
    exists (
      select 1 from public.formations f
      where f.id = formation_id and f.formateur_id = auth.uid()
    )
  );

-- L'admin voit tout (paiements, stats globales)
create policy "inscriptions: admin voit tout"
  on public.inscriptions for select
  using (public.current_role() = 'admin');

-- --- contenu pédagogique -----------------------------------------------
-- Uniquement les élèves dont le paiement est validé peuvent consulter les cours.
create policy "cours: élève inscrit et payé"
  on public.cours for select
  using (
    exists (
      select 1 from public.inscriptions i
      where i.formation_id = cours.formation_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

create policy "modules: élève inscrit et payé"
  on public.formation_modules for select
  using (
    exists (
      select 1
      from public.cours c
      join public.inscriptions i on i.formation_id = c.formation_id
      where c.id = formation_modules.cours_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

create policy "ressources: élève inscrit et payé"
  on public.module_resources for select
  using (
    exists (
      select 1
      from public.formation_modules m
      join public.cours c on c.id = m.cours_id
      join public.inscriptions i on i.formation_id = c.formation_id
      where m.id = module_resources.module_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

create policy "quiz: élève inscrit et payé"
  on public.module_quizzes for select
  using (
    exists (
      select 1
      from public.formation_modules m
      join public.cours c on c.id = m.cours_id
      join public.inscriptions i on i.formation_id = c.formation_id
      where m.id = module_quizzes.module_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

create policy "questions: élève inscrit et payé"
  on public.quiz_questions for select
  using (
    exists (
      select 1
      from public.module_quizzes q
      join public.formation_modules m on m.id = q.module_id
      join public.cours c on c.id = m.cours_id
      join public.inscriptions i on i.formation_id = c.formation_id
      where q.id = quiz_questions.quiz_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

create policy "options: élève inscrit et payé"
  on public.quiz_options for select
  using (
    exists (
      select 1
      from public.quiz_questions question
      join public.module_quizzes q on q.id = question.quiz_id
      join public.formation_modules m on m.id = q.module_id
      join public.cours c on c.id = m.cours_id
      join public.inscriptions i on i.formation_id = c.formation_id
      where question.id = quiz_options.question_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

create policy "modules détaillés: élève inscrit et payé"
  on public.modules for select
  using (
    exists (
      select 1 from public.inscriptions i
      where i.formation_id = modules.formation_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

create policy "chapitres: élève inscrit et payé"
  on public.chapitres for select
  using (
    exists (
      select 1
      from public.modules m
      join public.inscriptions i on i.formation_id = m.formation_id
      where m.id = chapitres.module_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

create policy "leçons: élève inscrit et payé"
  on public.lecons for select
  using (
    exists (
      select 1
      from public.chapitres c
      join public.modules m on m.id = c.module_id
      join public.inscriptions i on i.formation_id = m.formation_id
      where c.id = lecons.chapitre_id
        and lecons.is_published = true
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

-- Remarque : l'INSERT/UPDATE de statut_paiement se fait uniquement via
-- une fonction serveur (webhook Konnect) avec la clé service_role,
-- jamais directement depuis le client — c'est ce qui empêche un élève
-- de se donner un accès "payé" sans payer.

create or replace function public.create_inscription_with_formula(
  p_formation_id uuid,
  p_formule_choisie text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_eleve_id uuid := auth.uid();
  v_prix_base numeric(10,2);
  v_supplement numeric(10,2);
  v_inscription_id uuid;
begin
  if v_eleve_id is null then
    raise exception 'Authentification requise' using errcode = '28000';
  end if;

  select f.prix into v_prix_base
  from public.formations f
  where f.id = p_formation_id;

  if not found then
    raise exception 'Formation introuvable' using errcode = 'P0002';
  end if;

  case p_formule_choisie
    when 'initiale' then v_supplement := 0;
    when 'formule_2' then v_supplement := 200;
    when 'formule_3' then v_supplement := 600;
    else raise exception 'Formule invalide' using errcode = '22023';
  end case;

  insert into public.inscriptions (
    eleve_id,
    formation_id,
    formule_choisie,
    prix_choisi,
    statut_paiement,
    progression
  ) values (
    v_eleve_id,
    p_formation_id,
    p_formule_choisie,
    v_prix_base + v_supplement,
    'en_attente',
    0
  )
  returning id into v_inscription_id;

  return v_inscription_id;
end;
$$;

revoke all on function public.create_inscription_with_formula(uuid, text) from public;
revoke all on function public.create_inscription_with_formula(uuid, text) from anon;
grant execute on function public.create_inscription_with_formula(uuid, text) to authenticated;
