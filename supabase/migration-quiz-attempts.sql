-- Persist student quiz scores for the learner dashboard.
-- Create the legacy course/quiz tables when schema.sql was not applied to
-- an existing database. All definitions are safe to rerun.
create table if not exists public.cours (
  id uuid primary key default gen_random_uuid(),
  formation_id uuid not null unique references public.formations(id) on delete cascade,
  titre text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.formation_modules (
  id uuid primary key default gen_random_uuid(),
  cours_id uuid not null references public.cours(id) on delete cascade,
  titre text not null,
  slug text not null,
  description text,
  position integer not null default 1,
  unique (cours_id, slug),
  unique (cours_id, position)
);

create table if not exists public.module_resources (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.formation_modules(id) on delete cascade,
  type text not null check (type in ('video', 'audio', 'pdf')),
  titre text not null,
  url text not null,
  position integer not null default 1,
  unique (module_id, position)
);

create table if not exists public.module_quizzes (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null unique references public.formation_modules(id) on delete cascade,
  titre text not null,
  score_passage integer not null default 80
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.module_quizzes(id) on delete cascade,
  question text not null,
  position integer not null default 1,
  unique (quiz_id, position)
);

create table if not exists public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  libelle text not null,
  est_correcte boolean not null default false,
  position integer not null default 1,
  unique (question_id, position)
);

alter table public.cours enable row level security;
alter table public.formation_modules enable row level security;
alter table public.module_resources enable row level security;
alter table public.module_quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;

drop policy if exists "cours: élève inscrit et payé" on public.cours;
create policy "cours: élève inscrit et payé" on public.cours for select
  using (exists (
    select 1 from public.inscriptions i
    where i.formation_id = cours.formation_id
      and i.eleve_id = auth.uid()
      and i.statut_paiement = 'reussi'
  ));

drop policy if exists "modules: élève inscrit et payé" on public.formation_modules;
create policy "modules: élève inscrit et payé" on public.formation_modules for select
  using (exists (
    select 1 from public.cours c
    join public.inscriptions i on i.formation_id = c.formation_id
    where c.id = formation_modules.cours_id
      and i.eleve_id = auth.uid()
      and i.statut_paiement = 'reussi'
  ));

drop policy if exists "ressources: élève inscrit et payé" on public.module_resources;
create policy "ressources: élève inscrit et payé" on public.module_resources for select
  using (exists (
    select 1 from public.formation_modules m
    join public.cours c on c.id = m.cours_id
    join public.inscriptions i on i.formation_id = c.formation_id
    where m.id = module_resources.module_id
      and i.eleve_id = auth.uid()
      and i.statut_paiement = 'reussi'
  ));

drop policy if exists "quiz: élève inscrit et payé" on public.module_quizzes;
create policy "quiz: élève inscrit et payé" on public.module_quizzes for select
  using (exists (
    select 1 from public.formation_modules m
    join public.cours c on c.id = m.cours_id
    join public.inscriptions i on i.formation_id = c.formation_id
    where m.id = module_quizzes.module_id
      and i.eleve_id = auth.uid()
      and i.statut_paiement = 'reussi'
  ));

drop policy if exists "questions: élève inscrit et payé" on public.quiz_questions;
create policy "questions: élève inscrit et payé" on public.quiz_questions for select
  using (exists (
    select 1 from public.module_quizzes q
    join public.formation_modules m on m.id = q.module_id
    join public.cours c on c.id = m.cours_id
    join public.inscriptions i on i.formation_id = c.formation_id
    where q.id = quiz_questions.quiz_id
      and i.eleve_id = auth.uid()
      and i.statut_paiement = 'reussi'
  ));

drop policy if exists "options: élève inscrit et payé" on public.quiz_options;
create policy "options: élève inscrit et payé" on public.quiz_options for select
  using (exists (
    select 1 from public.quiz_questions question
    join public.module_quizzes q on q.id = question.quiz_id
    join public.formation_modules m on m.id = q.module_id
    join public.cours c on c.id = m.cours_id
    join public.inscriptions i on i.formation_id = c.formation_id
    where question.id = quiz_options.question_id
      and i.eleve_id = auth.uid()
      and i.statut_paiement = 'reussi'
  ));

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  eleve_id uuid not null references public.profiles(id) on delete cascade,
  quiz_id uuid not null references public.module_quizzes(id) on delete cascade,
  score integer not null check (score between 0 and 100),
  created_at timestamptz not null default now()
);

create index if not exists quiz_attempts_eleve_created_at_idx
  on public.quiz_attempts (eleve_id, created_at desc);

alter table public.quiz_attempts enable row level security;

drop policy if exists "quiz_attempts: élève lit ses résultats" on public.quiz_attempts;
create policy "quiz_attempts: élève lit ses résultats"
  on public.quiz_attempts for select
  using (auth.uid() = eleve_id);

drop policy if exists "quiz_attempts: élève enregistre un résultat payé" on public.quiz_attempts;
create policy "quiz_attempts: élève enregistre un résultat payé"
  on public.quiz_attempts for insert
  with check (
    auth.uid() = eleve_id
    and exists (
      select 1
      from public.module_quizzes q
      join public.formation_modules m on m.id = q.module_id
      join public.cours c on c.id = m.cours_id
      join public.inscriptions i on i.formation_id = c.formation_id
      where q.id = quiz_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );