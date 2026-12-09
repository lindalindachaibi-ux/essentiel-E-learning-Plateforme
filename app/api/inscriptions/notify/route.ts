import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "../../../../lib/supabase/server"; // adaptez le chemin à votre client serveur

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non connecté" }, { status: 401 });

  const { formationId, formule } = await req.json();

  // On relit tout côté serveur : on ne fait pas confiance au client
  const { data: formation } = await supabase
    .from("formations")
    .select("titre, prix")
    .eq("id", formationId)
    .maybeSingle();

  const { data: profile } = await supabase
    .from("profiles")
    .select("prenom, nom, telephone")
    .eq("id", user.id)
    .maybeSingle();

  if (!formation) return NextResponse.json({ error: "Formation introuvable" }, { status: 404 });

  const supplements: Record<string, number> = { initiale: 0, formule_2: 200, formule_3: 600 };
  const total = Number(formation.prix ?? 0) + (supplements[formule] ?? 0);
  const nomComplet = `${profile?.prenom ?? ""} ${profile?.nom ?? ""}`.trim();

  const from = process.env.MAIL_FROM!;

  const [eleve, admin] = await Promise.allSettled([
    resend.emails.send({
      from,
      to: user.email!,
      subject: `Votre inscription : ${formation.titre}`,
      html: `
        <p>Bonjour ${profile?.prenom ?? ""},</p>
        <p>Votre inscription à <strong>${formation.titre}</strong> (${formule}) a bien été enregistrée.</p>
        <p>Total à payer : <strong>${total} DT</strong>.</p>
        <p>Pour finaliser, effectuez le paiement via WhatsApp (D17, mandat minute ou virement bancaire).</p>
        <p>À très vite,<br/>L'équipe Essenti'Elle</p>`,
    }),
    resend.emails.send({
      from,
      to: process.env.ADMIN_NOTIFY_EMAIL!,
      replyTo: user.email!,
      subject: `Nouvelle inscription : ${formation.titre}`,
      html: `
        <p><strong>Nouvelle inscription</strong></p>
        <ul>
          <li>Élève : ${nomComplet}</li>
          <li>Email : ${user.email}</li>
          <li>Téléphone : ${profile?.telephone ?? "—"}</li>
          <li>Formation : ${formation.titre}</li>
          <li>Formule : ${formule}</li>
          <li>Total : ${total} DT</li>
        </ul>`,
    }),
  ]);

  // L'inscription est déjà enregistrée : on ne bloque jamais l'élève si un email échoue
  if (eleve.status === "rejected" || admin.status === "rejected") {
    console.error("[notify] échec email", { eleve, admin });
  }

  return NextResponse.json({ ok: true });
}