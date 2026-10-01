import { redirect } from "next/navigation";

export default function FormationPaiementPage({
	params,
}: {
	params: { slug: string };
}) {
	redirect(`/formations/${encodeURIComponent(params.slug)}/inscription`);
}
