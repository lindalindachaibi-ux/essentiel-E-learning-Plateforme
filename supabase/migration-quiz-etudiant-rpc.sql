-- Chargement léger et sécurisé des quiz pour les élèves.
-- À exécuter après migration-admin-module-quizzes.sql.

create or replace function public.get_student_module_quizzes(p_formation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_question_text_column text;
  v_option_text_column text;
  v_question_type_expression text;
  v_source_module_expression text;
  v_result jsonb;
begin
  select p.role::text into v_role
  from public.profiles p
  where p.id = auth.uid();

  if auth.uid() is null or v_role is distinct from 'eleve' then
    raise exception 'Permission denied';
  end if;

  if not exists (
    select 1 from public.inscriptions i
    where i.formation_id = p_formation_id
      and i.eleve_id = auth.uid()
      and i.statut_paiement = 'reussi'
  ) then
    raise exception 'Paid enrollment required';
  end if;

  select case
    when exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'quiz_questions' and column_name = 'enonce'
    ) then 'enonce'
    else 'question'
  end into v_question_text_column;

  select case
    when exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'quiz_options' and column_name = 'texte'
    ) then 'texte'
    else 'libelle'
  end into v_option_text_column;

  select case
    when exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'quiz_questions' and column_name = 'type'
    ) then 'coalesce(question.type, ''unique'')'
    else '''unique''::text'
  end into v_question_type_expression;

  select case
    when exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'formation_modules' and column_name = 'source_module_id'
    ) then 'module.source_module_id'
    else 'null::uuid'
  end into v_source_module_expression;

  execute format($query$
    select coalesce(jsonb_agg(
      jsonb_build_object(
        'moduleId', %s,
        'modulePosition', module.position,
        'quizzes', jsonb_build_array(jsonb_build_object(
          'id', quiz.id,
          'titre', quiz.titre,
          'score_passage', quiz.score_passage,
          'quiz_questions', coalesce((
            select jsonb_agg(jsonb_build_object(
              'id', question.id,
              'question', question.%I,
              'type', %s,
              'position', question.position,
              'quiz_options', coalesce((
                select jsonb_agg(jsonb_build_object(
                  'id', option.id,
                  'libelle', option.%I,
                  'position', option.position
                ) order by option.position)
                from public.quiz_options option
                where option.question_id = question.id
              ), '[]'::jsonb)
            ) order by question.position)
            from public.quiz_questions question
            where question.quiz_id = quiz.id
          ), '[]'::jsonb)
        ))
      ) order by module.position
    ), '[]'::jsonb)
    from public.formation_modules module
    join public.cours course on course.id = module.cours_id
    join public.module_quizzes quiz on quiz.module_id = module.id
    where course.formation_id = $1
  $query$,
    v_source_module_expression,
    v_question_text_column,
    v_question_type_expression,
    v_option_text_column
  ) into v_result using p_formation_id;

  return v_result;
end;
$$;

revoke all on function public.get_student_module_quizzes(uuid) from public, anon;
grant execute on function public.get_student_module_quizzes(uuid) to authenticated;

notify pgrst, 'reload schema';