-- À exécuter dans Supabase SQL Editor.
-- Cette policy autorise uniquement un élève connecté à créer sa propre
-- inscription, sans pouvoir la déclarer payée lui-même.

drop policy if exists "inscriptions: eleve crée la sienne" on public.inscriptions;

create policy "inscriptions: eleve crée la sienne"
  on public.inscriptions for insert
  with check (
    auth.uid() = eleve_id
    and statut_paiement = 'en_attente'
    and progression = 0
  );