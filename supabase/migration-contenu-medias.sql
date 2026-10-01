-- Adds image, video, and audio resources to modules and chapters,
-- and image support to lessons.
alter table public.modules
  add column if not exists image_url text,
  add column if not exists video_url text,
  add column if not exists audio_url text;

alter table public.chapitres
  add column if not exists image_url text,
  add column if not exists video_url text,
  add column if not exists audio_url text;

alter table public.lecons
  add column if not exists image_url text;