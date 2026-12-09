import { NextResponse } from "next/server";
import { generateCertificatePdf } from "../../../../lib/certificates/generate";
import { createClient } from "../../../../lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const { data: certificate } = await supabase
    .from("certificats")
    .select("numero, nom_eleve, titre_formation, domaine, formations!inner(slug)")
    .eq("formations.slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!certificate) {
    return NextResponse.json({ error: "Certificat introuvable." }, { status: 404 });
  }

  try {
    const pdfBytes = await generateCertificatePdf(certificate);
    const safeNumber = certificate.numero.replace(/[^A-Za-z0-9_-]/g, "-");

    return new Response(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="certificat-${safeNumber}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Impossible de générer le certificat." }, { status: 500 });
  }
}