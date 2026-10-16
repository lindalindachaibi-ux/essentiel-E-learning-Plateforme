import { NextResponse } from "next/server";
import { AwsClient } from "aws4fetch";
import { createClient } from "../../../lib/supabase/server";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "application/pdf",
  "audio/mpeg",
  "audio/mp4",
  "audio/wav",
  "audio/ogg",
]);

const r2 = new AwsClient({
  accessKeyId: process.env.R2_ACCESS_KEY_ID!,
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  service: "s3",
  region: "auto",
});

export async function POST(req: Request) {
  // 1. Utilisateur connecté ?
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Votre session a expiré. Reconnectez-vous." },
      { status: 401 }
    );
  }

  // 2. Rôle admin uniquement
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Non autorisé." }, { status: 403 });
  }

  // 3. Validation du fichier
  const { fileName, contentType, size, folder } = await req.json();

  if (!ALLOWED_TYPES.has(contentType)) {
    return NextResponse.json({ error: "Format non accepté." }, { status: 400 });
  }
  if (typeof size !== "number" || size <= 0 || size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "Le fichier dépasse la limite de 50 Mo." },
      { status: 400 }
    );
  }

  // 4. Chemin sécurisé (même structure qu'avant : user.id/dossier/uuid-nom)
  const safeFolder = String(folder ?? "")
    .replace(/\.\./g, "")
    .replace(/[^a-zA-Z0-9/_-]+/g, "");
  const safeName = String(fileName ?? "fichier")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-");
  const path = `${user.id}/${safeFolder}/${crypto.randomUUID()}-${safeName}`;

  // 5. URL d'envoi temporaire (10 minutes) vers R2
  const url = new URL(
    `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET}/${path}`
  );
  url.searchParams.set("X-Amz-Expires", "600");

  const signed = await r2.sign(
    new Request(url, {
      method: "PUT",
      headers: { "Content-Type": contentType },
    }),
    { aws: { signQuery: true } }
  );

  return NextResponse.json({
    uploadUrl: signed.url,
    publicUrl: `${process.env.NEXT_PUBLIC_MEDIA_BASE_URL}/${path}`,
  });
}