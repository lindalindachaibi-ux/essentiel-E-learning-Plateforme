-- Administration sécurisée des quiz de modules.
-- À exécuter dans l'éditeur SQL Supabase après schema.sql et les migrations de contenu.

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

alter table public.quiz_questions add column if not exists enonce text;
alter table public.quiz_questions add column if not exists type text not null default 'unique';
alter table public.quiz_questions add column if not exists explication text;
alter table public.quiz_options add column if not exists texte text;

update public.quiz_questions set enonce = question where enonce is null;
update public.quiz_options set texte = libelle where texte is null;

do $migration$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'quiz_questions' and column_name = 'question'
  ) then
    alter table public.quiz_questions alter column question drop not null;
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'quiz_options' and column_name = 'libelle'
  ) then
    alter table public.quiz_options alter column libelle drop not null;
  end if;
end
$migration$;

alter table public.quiz_questions alter column enonce set not null;
alter table public.quiz_options alter column texte set not null;
alter table public.module_quizzes alter column score_passage set default 80;

do $migration$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.quiz_questions'::regclass and conname = 'quiz_questions_type_check'
  ) then
    alter table public.quiz_questions
      add constraint quiz_questions_type_check check (type in ('unique', 'multiple'));
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.module_quizzes'::regclass and conname = 'module_quizzes_score_passage_check'
  ) then
    alter table public.module_quizzes
      add constraint module_quizzes_score_passage_check check (score_passage between 1 and 100);
  end if;
end
$migration$;

create or replace function public.sync_legacy_quiz_question_columns()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.enonce := coalesce(nullif(btrim(new.enonce), ''), nullif(btrim(new.question), ''));
  new.question := coalesce(nullif(btrim(new.question), ''), new.enonce);
  return new;
end;
$$;

create or replace function public.sync_legacy_quiz_option_columns()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.texte := coalesce(nullif(btrim(new.texte), ''), nullif(btrim(new.libelle), ''));
  new.libelle := coalesce(nullif(btrim(new.libelle), ''), new.texte);
  return new;
end;
$$;

drop trigger if exists quiz_questions_sync_legacy_columns on public.quiz_questions;
create trigger quiz_questions_sync_legacy_columns
  before insert or update on public.quiz_questions
  for each row execute function public.sync_legacy_quiz_question_columns();

drop trigger if exists quiz_options_sync_legacy_columns on public.quiz_options;
create trigger quiz_options_sync_legacy_columns
  before insert or update on public.quiz_options
  for each row execute function public.sync_legacy_quiz_option_columns();

-- Les modules créés dans le gestionnaire de formations sont aussi des modules de cours.
alter table public.formation_modules
  add column if not exists source_module_id uuid references public.modules(id) on delete set null;
create unique index if not exists formation_modules_source_module_uidx
  on public.formation_modules (source_module_id);

insert into public.cours (formation_id, titre)
select f.id, f.titre
from public.formations f
on conflict (formation_id) do nothing;

insert into public.formation_modules (cours_id, titre, slug, description, position, source_module_id)
select c.id, m.titre, 'module-' || m.id::text, m.description, m.position, m.id
from public.modules m
join public.cours c on c.formation_id = m.formation_id
on conflict (cours_id, position) do update
set source_module_id = coalesce(public.formation_modules.source_module_id, excluded.source_module_id);

create or replace function public.sync_module_to_course_quiz_module()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cours_id uuid;
begin
  insert into public.cours (formation_id, titre)
  select f.id, f.titre from public.formations f where f.id = new.formation_id
  on conflict (formation_id) do nothing;

  select c.id into v_cours_id from public.cours c where c.formation_id = new.formation_id;

  insert into public.formation_modules (cours_id, titre, slug, description, position, source_module_id)
  values (v_cours_id, new.titre, 'module-' || new.id::text, new.description, new.position, new.id)
  on conflict (source_module_id) do update set
    titre = excluded.titre,
    description = excluded.description,
    position = excluded.position;

  return new;
end;
$$;

drop trigger if exists modules_sync_course_quiz_module on public.modules;
create trigger modules_sync_course_quiz_module
  after insert or update of formation_id, titre, description, position on public.modules
  for each row execute function public.sync_module_to_course_quiz_module();

alter table public.cours enable row level security;
alter table public.formation_modules enable row level security;
alter table public.module_quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;

drop policy if exists "cours: gestionnaire lecture" on public.cours;
create policy "cours: gestionnaire lecture" on public.cours for select
using (
  public.current_role() = 'admin'
  or exists (
    select 1 from public.formations f
    where f.id = cours.formation_id and f.formateur_id = auth.uid()
  )
);

drop policy if exists "modules de cours: gestionnaire lecture" on public.formation_modules;
create policy "modules de cours: gestionnaire lecture" on public.formation_modules for select
using (
  public.current_role() = 'admin'
  or exists (
    select 1 from public.cours c
    join public.formations f on f.id = c.formation_id
    where c.id = formation_modules.cours_id and f.formateur_id = auth.uid()
  )
);

drop policy if exists "quiz: gestionnaire gère" on public.module_quizzes;
create policy "quiz: gestionnaire gère" on public.module_quizzes for all
using (
  public.current_role() = 'admin'
  or exists (
    select 1 from public.formation_modules m
    join public.cours c on c.id = m.cours_id
    join public.formations f on f.id = c.formation_id
    where m.id = module_quizzes.module_id and f.formateur_id = auth.uid()
  )
)
with check (
  public.current_role() = 'admin'
  or exists (
    select 1 from public.formation_modules m
    join public.cours c on c.id = m.cours_id
    join public.formations f on f.id = c.formation_id
    where m.id = module_quizzes.module_id and f.formateur_id = auth.uid()
  )
);

drop policy if exists "questions: gestionnaire gère" on public.quiz_questions;
create policy "questions: gestionnaire gère" on public.quiz_questions for all
using (
  public.current_role() = 'admin'
  or exists (
    select 1 from public.module_quizzes q
    join public.formation_modules m on m.id = q.module_id
    join public.cours c on c.id = m.cours_id
    join public.formations f on f.id = c.formation_id
    where q.id = quiz_questions.quiz_id and f.formateur_id = auth.uid()
  )
)
with check (
  public.current_role() = 'admin'
  or exists (
    select 1 from public.module_quizzes q
    join public.formation_modules m on m.id = q.module_id
    join public.cours c on c.id = m.cours_id
    join public.formations f on f.id = c.formation_id
    where q.id = quiz_questions.quiz_id and f.formateur_id = auth.uid()
  )
);

drop policy if exists "options: gestionnaire gère" on public.quiz_options;
create policy "options: gestionnaire gère" on public.quiz_options for all
using (
  public.current_role() = 'admin'
  or exists (
    select 1 from public.quiz_questions question
    join public.module_quizzes q on q.id = question.quiz_id
    join public.formation_modules m on m.id = q.module_id
    join public.cours c on c.id = m.cours_id
    join public.formations f on f.id = c.formation_id
    where question.id = quiz_options.question_id and f.formateur_id = auth.uid()
  )
)
with check (
  public.current_role() = 'admin'
  or exists (
    select 1 from public.quiz_questions question
    join public.module_quizzes q on q.id = question.quiz_id
    join public.formation_modules m on m.id = q.module_id
    join public.cours c on c.id = m.cours_id
    join public.formations f on f.id = c.formation_id
    where question.id = quiz_options.question_id and f.formateur_id = auth.uid()
  )
);

drop policy if exists "options: élève inscrit et payé" on public.quiz_options;
create policy "options: élève inscrit et payé" on public.quiz_options for select
using (
  exists (
    select 1 from public.quiz_questions question
    join public.module_quizzes q on q.id = question.quiz_id
    join public.formation_modules m on m.id = q.module_id
    join public.cours c on c.id = m.cours_id
    join public.inscriptions i on i.formation_id = c.formation_id
    where question.id = quiz_options.question_id
      and i.eleve_id = auth.uid()
      and i.statut_paiement = 'reussi'
  )
);

revoke all on table public.quiz_options from anon, authenticated;
grant select (id, question_id, texte, libelle, position) on table public.quiz_options to authenticated;

create or replace view public.quiz_options_publiques
with (security_invoker = true)
as
select id, question_id, texte, position
from public.quiz_options;
revoke all on public.quiz_options_publiques from anon;
grant select on public.quiz_options_publiques to authenticated;

-- On réutilise quiz_attempts : seule l'écriture serveur est permise aux élèves.
alter table public.quiz_attempts
  add column if not exists reussi boolean not null default false,
  add column if not exists reponses jsonb not null default '{}'::jsonb;
create index if not exists quiz_attempts_eleve_created_at_idx
  on public.quiz_attempts (eleve_id, created_at desc);
alter table public.quiz_attempts enable row level security;
drop policy if exists "quiz_attempts: élève lit ses résultats" on public.quiz_attempts;
create policy "quiz_attempts: élève lit ses résultats" on public.quiz_attempts for select
using (auth.uid() = eleve_id);
drop policy if exists "quiz_attempts: élève enregistre un résultat payé" on public.quiz_attempts;
revoke insert, update, delete on public.quiz_attempts from anon, authenticated;
grant select on public.quiz_attempts to authenticated;

create or replace function public.admin_get_module_quiz(p_cours_id uuid, p_module_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_formateur_id uuid;
  v_result jsonb;
begin
  select role into v_role from public.profiles where id = auth.uid();
  select f.formateur_id into v_formateur_id
  from public.formation_modules m
  join public.cours c on c.id = m.cours_id
  join public.formations f on f.id = c.formation_id
  where m.id = p_module_id and c.id = p_cours_id;

  if v_role is null or v_role not in ('admin', 'formateur') or v_formateur_id is null
     or (v_role = 'formateur' and v_formateur_id <> auth.uid()) then
    raise exception 'Permission denied';
  end if;

  select jsonb_build_object(
    'id', q.id,
    'titre', q.titre,
    'score_passage', q.score_passage,
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', question.id,
        'enonce', question.enonce,
        'type', question.type,
        'explication', question.explication,
        'options', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', option.id,
            'texte', option.texte,
            'est_correcte', option.est_correcte
          ) order by option.position)
          from public.quiz_options option
          where option.question_id = question.id
        ), '[]'::jsonb)
      ) order by question.position)
      from public.quiz_questions question
      where question.quiz_id = q.id
    ), '[]'::jsonb)
  ) into v_result
  from public.module_quizzes q
  where q.module_id = p_module_id;

  return v_result;
end;
$$;

create or replace function public.admin_save_module_quiz(p_cours_id uuid, p_module_id uuid, p_quiz jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_formateur_id uuid;
  v_quiz_id uuid;
  v_question_id uuid;
  v_option_id uuid;
  v_question jsonb;
  v_option jsonb;
  v_options jsonb;
  v_question_ids uuid[] := array[]::uuid[];
  v_option_ids uuid[];
  v_question_position integer := 0;
  v_option_position integer;
  v_correct_count integer;
begin
  select role into v_role from public.profiles where id = auth.uid();
  select f.formateur_id into v_formateur_id
  from public.formation_modules m
  join public.cours c on c.id = m.cours_id
  join public.formations f on f.id = c.formation_id
  where m.id = p_module_id and c.id = p_cours_id;

  if v_role is null or v_role not in ('admin', 'formateur') or v_formateur_id is null
     or (v_role = 'formateur' and v_formateur_id <> auth.uid()) then
    raise exception 'Permission denied';
  end if;
  if nullif(btrim(p_quiz->>'titre'), '') is null then
    raise exception 'Quiz title is required';
  end if;
  if coalesce((p_quiz->>'score_passage')::integer, 0) not between 1 and 100 then
    raise exception 'Passing score must be between 1 and 100';
  end if;
  if jsonb_typeof(p_quiz->'questions') <> 'array'
     or jsonb_array_length(p_quiz->'questions') < 1 then
    raise exception 'At least one question is required';
  end if;

  select id into v_quiz_id from public.module_quizzes where module_id = p_module_id;
  if v_quiz_id is null then
    insert into public.module_quizzes (module_id, titre, score_passage)
    values (p_module_id, btrim(p_quiz->>'titre'), (p_quiz->>'score_passage')::integer)
    returning id into v_quiz_id;
  else
    update public.module_quizzes
    set titre = btrim(p_quiz->>'titre'), score_passage = (p_quiz->>'score_passage')::integer
    where id = v_quiz_id;
    update public.quiz_questions set position = -position where quiz_id = v_quiz_id;
  end if;

  for v_question in select value from jsonb_array_elements(p_quiz->'questions')
  loop
    v_question_position := v_question_position + 1;
    if nullif(btrim(v_question->>'enonce'), '') is null then
      raise exception 'Question text is required';
    end if;
    if coalesce(v_question->>'type', '') not in ('unique', 'multiple') then
      raise exception 'Invalid question type';
    end if;
    v_options := v_question->'options';
    if jsonb_typeof(v_options) <> 'array' or jsonb_array_length(v_options) < 2 then
      raise exception 'At least two options are required per question';
    end if;
    select count(*) into v_correct_count
    from jsonb_array_elements(v_options) option_value
    where coalesce((option_value->>'est_correcte')::boolean, false);
    if v_correct_count < 1 or (v_question->>'type' = 'unique' and v_correct_count <> 1) then
      raise exception 'Invalid correct answer count';
    end if;
    if exists (
      select 1 from jsonb_array_elements(v_options) option_value
      where nullif(btrim(option_value->>'texte'), '') is null
    ) then
      raise exception 'Option text is required';
    end if;

    v_question_id := nullif(v_question->>'id', '')::uuid;
    if v_question_id is null then
      insert into public.quiz_questions (quiz_id, enonce, question, type, explication, position)
      values (v_quiz_id, btrim(v_question->>'enonce'), btrim(v_question->>'enonce'), v_question->>'type', nullif(btrim(v_question->>'explication'), ''), v_question_position)
      returning id into v_question_id;
    else
      if not exists (select 1 from public.quiz_questions where id = v_question_id and quiz_id = v_quiz_id) then
        raise exception 'Question does not belong to this quiz';
      end if;
      update public.quiz_questions
      set enonce = btrim(v_question->>'enonce'), question = btrim(v_question->>'enonce'),
          type = v_question->>'type', explication = nullif(btrim(v_question->>'explication'), ''),
          position = v_question_position
      where id = v_question_id;
    end if;
    v_question_ids := array_append(v_question_ids, v_question_id);

    v_option_ids := array[]::uuid[];
    v_option_position := 0;
    update public.quiz_options set position = -position where question_id = v_question_id;
    for v_option in select value from jsonb_array_elements(v_options)
    loop
      v_option_position := v_option_position + 1;
      v_option_id := nullif(v_option->>'id', '')::uuid;
      if v_option_id is null then
        insert into public.quiz_options (question_id, texte, libelle, est_correcte, position)
        values (v_question_id, btrim(v_option->>'texte'), btrim(v_option->>'texte'), coalesce((v_option->>'est_correcte')::boolean, false), v_option_position)
        returning id into v_option_id;
      else
        if not exists (select 1 from public.quiz_options where id = v_option_id and question_id = v_question_id) then
          raise exception 'Option does not belong to this question';
        end if;
        update public.quiz_options
        set texte = btrim(v_option->>'texte'), libelle = btrim(v_option->>'texte'),
            est_correcte = coalesce((v_option->>'est_correcte')::boolean, false), position = v_option_position
        where id = v_option_id;
      end if;
      v_option_ids := array_append(v_option_ids, v_option_id);
    end loop;
    delete from public.quiz_options where question_id = v_question_id and not (id = any(v_option_ids));
  end loop;

  delete from public.quiz_questions where quiz_id = v_quiz_id and not (id = any(v_question_ids));
  return v_quiz_id;
end;
$$;

create or replace function public.admin_delete_module_quiz(p_cours_id uuid, p_module_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_formateur_id uuid;
begin
  select role into v_role from public.profiles where id = auth.uid();
  select f.formateur_id into v_formateur_id
  from public.formation_modules m
  join public.cours c on c.id = m.cours_id
  join public.formations f on f.id = c.formation_id
  where m.id = p_module_id and c.id = p_cours_id;
  if v_role is null or v_role not in ('admin', 'formateur') or v_formateur_id is null
     or (v_role = 'formateur' and v_formateur_id <> auth.uid()) then
    raise exception 'Permission denied';
  end if;
  delete from public.module_quizzes where module_id = p_module_id;
end;
$$;

create or replace function public.submit_module_quiz(p_quiz_id uuid, p_reponses jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_quiz public.module_quizzes%rowtype;
  v_question record;
  v_answer jsonb;
  v_selected_ids text[];
  v_correct_ids text[];
  v_correct integer := 0;
  v_total integer := 0;
  v_score integer;
  v_reussi boolean;
begin
  select role into v_role from public.profiles where id = auth.uid();
  if v_role is distinct from 'eleve' then
    raise exception 'Permission denied';
  end if;
  select q.* into v_quiz
  from public.module_quizzes q
  join public.formation_modules m on m.id = q.module_id
  join public.cours c on c.id = m.cours_id
  join public.inscriptions i on i.formation_id = c.formation_id
  where q.id = p_quiz_id and i.eleve_id = auth.uid() and i.statut_paiement = 'reussi';
  if not found then
    raise exception 'Quiz not found or access denied';
  end if;
  if jsonb_typeof(p_reponses) <> 'object' then
    raise exception 'Answers must be an object';
  end if;

  for v_question in
    select id from public.quiz_questions where quiz_id = p_quiz_id order by position
  loop
    v_total := v_total + 1;
    if not (p_reponses ? v_question.id::text) then
      raise exception 'Every question must be answered';
    end if;
    v_answer := p_reponses->(v_question.id::text);
    if jsonb_typeof(v_answer) = 'string' then
      v_answer := jsonb_build_array(v_answer #>> '{}');
    elsif jsonb_typeof(v_answer) <> 'array' then
      raise exception 'Invalid answer format';
    end if;
    select coalesce(array_agg(answer_id order by answer_id), array[]::text[])
      into v_selected_ids from jsonb_array_elements_text(v_answer) answer_id;
    select coalesce(array_agg(o.id::text order by o.id::text), array[]::text[])
      into v_correct_ids from public.quiz_options o
      where o.question_id = v_question.id and o.est_correcte;
    if v_selected_ids = v_correct_ids then
      v_correct := v_correct + 1;
    end if;
  end loop;
  if v_total = 0 then
    raise exception 'Quiz has no questions';
  end if;

  -- Score = questions entirely correct / total questions * 100; pass when score >= score_passage.
  v_score := round((v_correct::numeric / v_total) * 100)::integer;
  v_reussi := v_score >= v_quiz.score_passage;
  insert into public.quiz_attempts (eleve_id, quiz_id, score, reussi, reponses)
  values (auth.uid(), p_quiz_id, v_score, v_reussi, p_reponses);
  return jsonb_build_object('score', v_score, 'correct', v_correct, 'total', v_total, 'scorePassage', v_quiz.score_passage);
end;
$$;

revoke all on function public.admin_get_module_quiz(uuid, uuid) from public, anon;
revoke all on function public.admin_save_module_quiz(uuid, uuid, jsonb) from public, anon;
revoke all on function public.admin_delete_module_quiz(uuid, uuid) from public, anon;
revoke all on function public.submit_module_quiz(uuid, jsonb) from public, anon;
grant execute on function public.admin_get_module_quiz(uuid, uuid) to authenticated;
grant execute on function public.admin_save_module_quiz(uuid, uuid, jsonb) to authenticated;
grant execute on function public.admin_delete_module_quiz(uuid, uuid) to authenticated;
grant execute on function public.submit_module_quiz(uuid, jsonb) to authenticated;

comment on function public.submit_module_quiz(uuid, jsonb) is
  'Calcul serveur: (questions entièrement justes / nombre de questions) * 100; réussite si score >= score_passage.';