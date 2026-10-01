-- Autorise plusieurs modules dans une même formation.
-- À exécuter dans l'éditeur SQL de Supabase pour une base existante.

alter table public.modules
  drop constraint if exists modules_formation_id_key;

create index if not exists modules_formation_position_idx
  on public.modules (formation_id, position);