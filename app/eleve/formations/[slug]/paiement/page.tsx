import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../../../lib/supabase/server";
import PaymentForm from "./PaymentForm";

export default async function PaiementFormationPage({
  params,
}: {
  params: { slug: string };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=/eleve/formations/${params.slug}/paiement`);

  const { data: formation } = await supabase
    .from("formations")
    .select("id, slug, titre, description, prix, image_url")
    .eq("slug", params.slug)
    .eq("is_published", true)
    .single();

  if (!formation) notFound();

  const { data: inscription } = await supabase
    .from("inscriptions")
    .select("statut_paiement, formule_choisie, prix_choisi")
    .eq("eleve_id", user.id)
    .eq("formation_id", formation.id)
    .single();

  if (!inscription) notFound();

  if (inscription.statut_paiement === "reussi") {
    redirect(`/eleve/formations/${formation.slug}`);
  }

  const formulaLabels: Record<string, string> = {
    initiale: "Formule initiale",
    formule_2: "Formule 2",
    formule_3: "Formule 3",
  };
  const formulaLabel = formulaLabels[inscription.formule_choisie] ?? "Formule initiale";

  const { data: profile } = await supabase
    .from("profiles")
    .select("prenom, nom, email, telephone")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <main className="min-h-screen bg-beige-100 px-5 py-10 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/eleve"
          className="text-xs font-semibold uppercase tracking-[0.16em] text-olive-700 hover:text-gold-600"
        >
          ← Retour à mon espace
        </Link>

        <section className="mt-8 overflow-hidden border border-olive-200 bg-white/80">
          {formation.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={formation.image_url} alt={formation.titre} className="aspect-[5/2] w-full object-cover" />
          )}
          <div className="p-7 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">
              Étape suivante
            </p>
            <h1 className="mt-3 text-4xl text-olive-800">Paiement de la formation</h1>
            <h2 className="mt-6 text-2xl text-olive-800">{formation.titre}</h2>
            <p className="mt-3 text-sm leading-6 text-ink/65">{formation.description}</p>

            <div className="mt-8 flex items-center justify-between border-y border-olive-200 py-5">
              <div>
                <span className="block text-sm text-ink/60">{formulaLabel}</span>
                <span className="mt-1 block text-sm text-ink/60">Montant à régler</span>
              </div>
              <span className="text-2xl font-semibold text-olive-700">{inscription.prix_choisi} DT</span>
            </div>

            <PaymentForm
              formationTitre={formation.titre}
              montant={inscription.prix_choisi}
              prenom={profile?.prenom ?? ""}
              nom={profile?.nom ?? ""}
              email={profile?.email ?? user.email ?? ""}
              telephone={profile?.telephone ?? ""}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
