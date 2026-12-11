import { redirect } from "next/navigation";

const WHATSAPP_NUMBER = "21620146674";

export default async function FormationPaiementPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const message =
		`Bonjour, je souhaite m'inscrire à la formation "${slug}". ` +
		`Pouvez-vous m'indiquer les modalités de paiement (D17, mandat minute, virement bancaire) ?`;

	redirect(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`);
}