-- Migration pour une base existante.
-- Ne pas réexécuter schema.sql en entier : il recrée notamment user_role.
-- Ce script ajoute uniquement la structure de contenu des formations.

create table if not exists public.cours (
  id uuid primary key default gen_random_uuid(),
  formation_id uuid not null unique references public.formations(id) on delete cascade,
  titre text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  formation_id uuid not null unique references public.formations(id) on delete cascade,
  titre text not null,
  description text,
  position integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chapitres (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  titre text not null,
  description text,
  position integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, position)
);

create table if not exists public.lecons (
  id uuid primary key default gen_random_uuid(),
  chapitre_id uuid not null references public.chapitres(id) on delete cascade,
  titre text not null,
  description text,
  contenu text,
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

alter table public.cours enable row level security;
alter table public.modules enable row level security;
alter table public.chapitres enable row level security;
alter table public.lecons enable row level security;

drop policy if exists "cours: eleve inscrit et paye" on public.cours;
create policy "cours: eleve inscrit et paye"
  on public.cours for select
  using (
    exists (
      select 1
      from public.inscriptions i
      where i.formation_id = cours.formation_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

drop policy if exists "modules détaillés: élève inscrit et payé" on public.modules;
create policy "modules détaillés: élève inscrit et payé"
  on public.modules for select
  using (
    exists (
      select 1
      from public.inscriptions i
      where i.formation_id = modules.formation_id
        and i.eleve_id = auth.uid()
        and i.statut_paiement = 'reussi'
    )
  );

drop policy if exists "chapitres: élève inscrit et payé" on public.chapitres;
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

drop policy if exists "leçons: élève inscrit et payé" on public.lecons;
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
