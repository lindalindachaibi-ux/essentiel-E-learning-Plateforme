-- Persist student quiz scores for the learner dashboard.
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