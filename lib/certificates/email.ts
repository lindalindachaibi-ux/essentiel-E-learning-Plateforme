import { createClient } from "../supabase/server";
import { generateCertificatePdf } from "./generate";

export async function sendCertificateByEmail(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: { id: string; email?: string },
  formationId: string,
) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    console.error("[certificate-email] RESEND_API_KEY ou EMAIL_FROM n'est pas configuré.");
    return;
  }

  if (!user.email) return;

  const { data: inscription } = await supabase
    .from("inscriptions")
    .select("id")
    .eq("eleve_id", user.id)
    .eq("formation_id", formationId)
    .maybeSingle();

  if (!inscription) return;

  const { data: certificate } = await supabase
    .from("certificats")
    .select("id, numero, nom_eleve, titre_formation, domaine, email_sent_at")
    .eq("inscription_id", inscription.id)
    .maybeSingle();

  if (!certificate || certificate.email_sent_at) return;

  const pdfBytes = await generateCertificatePdf(certificate);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [user.email],
      subject: `Votre certificat Essenti'Elle - ${certificate.titre_formation}`,
      html: `<p>Bonjour ${certificate.nom_eleve},</p>
        <p>Félicitations ! Votre formation <strong>${certificate.titre_formation}</strong> est terminée.</p>
        <p>Vous trouverez votre certificat officiel en pièce jointe.</p>
        <p>Essenti'Elle Formation et Bien-Être</p>`,
      attachments: [
        {
          filename: `certificat-${certificate.numero.replace(/[^A-Za-z0-9_-]/g, "-")}.pdf`,
          content: Buffer.from(pdfBytes).toString("base64"),
        },
      ],
    }),
  });

  if (!response.ok) {
    console.error("[certificate-email] Envoi refusé:", await response.text());
    return;
  }

  const { error: markSentError } = await supabase.rpc("mark_certificate_email_sent", {
    p_certificate_id: certificate.id,
  });
  if (markSentError) {
    console.error("[certificate-email] Impossible d'enregistrer l'envoi:", markSentError.message);
  }
}
