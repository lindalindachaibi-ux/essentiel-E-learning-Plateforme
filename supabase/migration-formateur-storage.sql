-- Public media bucket: public URLs can be displayed in student pages.
-- Trainers can only upload, replace, or delete files inside their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'formation-assets',
  'formation-assets',
  true,
  52428800,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'video/mp4', 'video/webm', 'application/pdf',
    'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "formateur: upload ses médias" on storage.objects;
create policy "formateur: upload ses médias"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'formation-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
  );

drop policy if exists "formateur: modifier ses médias" on storage.objects;
create policy "formateur: modifier ses médias"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'formation-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
  )
  with check (
    bucket_id = 'formation-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
  );

drop policy if exists "formateur: supprimer ses médias" on storage.objects;
create policy "formateur: supprimer ses médias"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'formation-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.current_role() in ('formateur'::public.user_role, 'admin'::public.user_role)
  );
