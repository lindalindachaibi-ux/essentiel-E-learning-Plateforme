# Essenti'Elle LMS — Étape 1 : Accueil + Auth + Rôles & sécurité

## Ce que contient cette étape

- `tailwind.config.ts` + `app/globals.css` — palette olive/beige/or et
  polices (Cormorant Garamond, Tangerine, Montserrat) reprises de la
  charte graphique.
- `supabase/schema.sql` — tables `profiles` (avec rôle `eleve` /
  `formateur` / `admin`), `formations`, `inscriptions`, + toutes les
  policies RLS (sécurité au niveau base de données, pas seulement côté
  interface).
- `lib/supabase/client.ts` et `server.ts` — connexion à Supabase côté
  navigateur et côté serveur.
- `middleware.ts` — protège `/eleve/*`, `/formateur/*`, `/admin/*`
  selon le rôle réel stocké dans `profiles` (jamais un rôle envoyé par
  le client).
- `app/(auth)/login` et `app/(auth)/register` — connexion / inscription.
  **Toute inscription crée un rôle `eleve` par défaut** ; un admin
  promeut ensuite un compte en formateur depuis son dashboard (étape 4).
- `app/page.tsx` — page d'accueil publique listant les formations
  publiées (visible sans compte, comme demandé).

## Pourquoi c'est sécurisé

1. **Le rôle n'est jamais fourni par le client.** Il vit uniquement
   dans `profiles.role`, en base, modifiable seulement par un admin
   (policy RLS dédiée).
2. **RLS activé sur toutes les tables.** Même si quelqu'un appelle
   l'API Supabase directement (en contournant le front), la base
   refuse les lectures/écritures non autorisées.
3. **Le paiement ne peut jamais être falsifié depuis le client.**
   `inscriptions.statut_paiement` ne sera modifié que par une route
   serveur (webhook Konnect) utilisant la clé `service_role`, jamais
   exposée au navigateur — c'est ce qui corrige la faille "contenu
   accessible sans paiement réel" relevée dans l'audit.
4. **Middleware + RLS = double verrou.** Le middleware évite d'afficher
   une page à laquelle l'utilisateur n'a pas droit ; RLS empêche de
   toute façon les données de sortir de la base si jamais le
   middleware était contourné.

## Mise en route

```bash
npm install
cp .env.local.example .env.local   # renseigner les clés Supabase
```

Dans le SQL Editor de Supabase, exécuter `supabase/schema.sql`.

Activer Google comme fournisseur OAuth dans
Supabase → Authentication → Providers (optionnel, déjà géré côté code).

```bash
npm run dev
```

## Prochaines étapes (à faire une par une, comme demandé)

1. ✅ Accueil + Auth + Rôles & sécurité (cette étape)
2. Espace **Élève** : dashboard, mes formations, page module
   (PDF/audio/vidéo), quiz avec seuil 80 %, verrouillage/déverrouillage
   séquentiel des modules, certificat.
3. Espace **Formateur** : CRUD formations, gestion des modules et quiz
   (drag & drop), suivi des élèves, statistiques.
4. Espace **Admin** : gestion des utilisateurs (dont promotion en
   formateur), modération des formations, vue globale des paiements,
   logs d'activité.
5. Intégration **paiement Konnect** (route serveur + webhook qui
   débloque `inscriptions.statut_paiement = 'reussi'`).
6. Page détail formation (`/formations/[slug]`) + page module protégée.

Dites-moi par quelle étape vous voulez continuer.
