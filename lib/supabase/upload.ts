import { createClient } from "./client";

const BUCKET = "formation-assets";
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

export async function uploadFormationAsset(file: File, folder: string): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Format non accepté. Utilisez une image, une vidéo MP4/WebM, un PDF ou un audio pris en charge.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Le fichier dépasse la limite de 50 Mo.");
  }

  const supabase = createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error("Votre session a expiré. Reconnectez-vous.");
  }

  const safeName = file.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-");
  const path = `${user.id}/${folder}/${crypto.randomUUID()}-${safeName}`;
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { cacheControl: "3600", contentType: file.type, upsert: false });

  if (uploadError) {
    throw new Error("Envoi impossible. Vérifiez la migration Storage et la taille du fichier.");
  }

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
