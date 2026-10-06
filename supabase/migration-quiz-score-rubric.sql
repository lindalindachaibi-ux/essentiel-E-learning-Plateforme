-- Met à jour le barème serveur des quiz existants sans créer de table.
-- Résultats avec 3 questions : 0/3 = 40 %, 1/3 = 60 %, 2/3 = 80 %, 3/3 = 100 %.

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
  v_question_is_correct boolean;
  v_details jsonb := '[]'::jsonb;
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
  where q.id = p_quiz_id
    and i.eleve_id = auth.uid()
    and i.statut_paiement = 'reussi';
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
      into v_selected_ids
      from jsonb_array_elements_text(v_answer) answer_id;
    select coalesce(array_agg(option.id::text order by option.id::text), array[]::text[])
      into v_correct_ids
      from public.quiz_options option
      where option.question_id = v_question.id and option.est_correcte;

    v_question_is_correct := v_selected_ids = v_correct_ids;
    if v_question_is_correct then
      v_correct := v_correct + 1;
    end if;
    v_details := v_details || jsonb_build_array(jsonb_build_object(
      'questionId', v_question.id,
      'correct', v_question_is_correct,
      'correctOptionIds', to_jsonb(v_correct_ids)
    ));
  end loop;

  if v_total = 0 then
    raise exception 'Quiz has no questions';
  end if;

  -- A fully correct question earns an equal share of the 60 points above the 40-point base.
  v_score := round(40 + (60 * v_correct::numeric / v_total))::integer;
  v_reussi := v_score >= v_quiz.score_passage;

  insert into public.quiz_attempts (eleve_id, quiz_id, score, reussi, reponses)
  values (auth.uid(), p_quiz_id, v_score, v_reussi, p_reponses);

  return jsonb_build_object(
    'score', v_score,
    'correct', v_correct,
    'total', v_total,
    'scorePassage', v_quiz.score_passage,
    'details', v_details
  );
end;
$$;

revoke all on function public.submit_module_quiz(uuid, jsonb) from public, anon;
grant execute on function public.submit_module_quiz(uuid, jsonb) to authenticated;
comment on function public.submit_module_quiz(uuid, jsonb) is
  'Barème serveur: 40 + 60 * questions entièrement justes / nombre de questions; réussite si score >= score_passage.';

notify pgrst, 'reload schema';