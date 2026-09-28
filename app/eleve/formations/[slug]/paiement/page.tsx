import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../../../lib/supabase/server";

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
    .select("statut_paiement")
    .eq("eleve_id", user.id)
    .eq("formation_id", formation.id)
    .single();

  if (!inscription) notFound();

  if (inscription.statut_paiement === "reussi") {
    redirect(`/eleve/formations/${formation.slug}`);
  }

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
              <span className="text-sm text-ink/60">Montant à régler</span>
              <span className="text-2xl font-semibold text-olive-700">{formation.prix} DT</span>
            </div>

            <div className="mt-8 border border-gold-200 bg-gold-50 px-5 py-4">
              <p className="text-sm leading-6 text-ink/70">
                Votre inscription est enregistrée. Le paiement sécurisé sera disponible ici avec le prestataire de paiement configuré.
              </p>
            </div>

            <button
              type="button"
              disabled
              className="mt-7 w-full bg-olive-700 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white opacity-50"
            >
              Paiement en ligne bientôt disponible
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
