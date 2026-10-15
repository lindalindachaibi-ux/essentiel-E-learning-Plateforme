import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { createClient } from "../../../../lib/supabase/server";

type Certificate = {
  numero: string;
  nom_eleve: string;
  titre_formation: string;
  domaine: string;
};

function drawCenteredText(
  page: ReturnType<PDFDocument["addPage"]>,
  text: string,
  centerX: number,
  y: number,
  maxWidth: number,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  color: ReturnType<typeof rgb>,
  preferredSize: number,
) {
  let size = preferredSize;
  while (font.widthOfTextAtSize(text, size) > maxWidth && size > 8) size -= 0.5;
  const width = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: centerX - width / 2, y, size, font, color });
}

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } },
) {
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
    .eq("formations.slug", params.slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!certificate) {
    return NextResponse.json({ error: "Certificat introuvable." }, { status: 404 });
  }

  try {
    const template = await readFile(path.join(process.cwd(), "public", "certificat-template.png"));
    const pdf = await PDFDocument.create();
    const background = await pdf.embedPng(template);
    const page = pdf.addPage([960, 720]);
    const regular = await pdf.embedFont(StandardFonts.TimesRoman);
    const bold = await pdf.embedFont(StandardFonts.TimesRomanBold);
    const gold = rgb(0.59, 0.37, 0.12);
    const ink = rgb(0.2, 0.2, 0.18);

    page.drawImage(background, { x: 0, y: 0, width: 960, height: 720 });
    drawCenteredText(page, certificate.nom_eleve, 480, 438, 610, bold, gold, 25);
    drawCenteredText(page, certificate.titre_formation, 480, 351, 650, bold, ink, 20);
    drawCenteredText(page, certificate.domaine, 526, 278, 205, regular, ink, 10);

    const pdfBytes = await pdf.save();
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