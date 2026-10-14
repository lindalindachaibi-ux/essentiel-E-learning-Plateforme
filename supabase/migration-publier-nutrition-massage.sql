do $$
declare
  updated_count integer;
begin
  update public.formations
  set is_published = true,
      updated_at = now()
  where id in (
    'f8cc297c-05fc-4f02-bc9e-c10794183a06'::uuid,
    '80e0a54d-dc84-4bf6-9119-4a6ba8ebeaa3'::uuid
  );

  get diagnostics updated_count = row_count;

  if updated_count <> 2 then
    raise exception 'Deux formations attendues avec les UUID fournis; formations mises à jour : %', updated_count;
  end if;
end;
$$;