import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../../../lib/supabase/server";

const WHATSAPP_NUMBER = "21623163109";

export default async function PaiementFormationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/eleve/formations/${slug}/paiement`)}`);
  }

  const { data: formation } = await supabase
    .from("formations")
    .select("id, slug, titre, description, prix, image_url")
    .eq("slug", slug)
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
    redirect(`/eleve/formations/${encodeURIComponent(formation.slug)}`);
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

  const nomComplet = `${profile?.prenom ?? ""} ${profile?.nom ?? ""}`.trim();

  const message =
    `Bonjour, je souhaite finaliser mon inscription.\n\n` +
    `Formation : ${formation.titre}\n` +
    `${formulaLabel}\n` +
    `Montant : ${inscription.prix_choisi} DT\n` +
    (nomComplet ? `Nom : ${nomComplet}\n` : "") +
    (profile?.telephone ? `Téléphone : ${profile.telephone}\n` : "") +
    `\nPouvez-vous m'indiquer comment payer (D17, mandat minute, virement bancaire) ?`;

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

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

            <div className="mt-8 space-y-5">
              <div className="border border-olive-200 bg-beige-100 p-5 text-sm leading-6 text-ink/70">
                <p className="font-semibold text-olive-800">Moyens de paiement acceptés</p>
                <ul className="mt-2 list-disc pl-5">
                  <li>D17</li>
                  <li>Mandat minute</li>
                  <li>Virement bancaire</li>
                  <li>Facilité de paiement de 4 jusqu'a 10 fois</li>
                </ul>
                <p className="mt-3">
                  Contactez-nous sur WhatsApp : nous vous enverrons les coordonnées de paiement
                  et activerons votre accès dès réception.
                </p>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 bg-green-600 px-6 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-green-700"
              >
                Payer via WhatsApp
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}