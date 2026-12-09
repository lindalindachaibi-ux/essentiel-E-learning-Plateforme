import { AwsClient } from "aws4fetch";

const r2 = new AwsClient({
  accessKeyId: process.env.R2_ACCESS_KEY_ID!,
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  service: "s3",
  region: "auto",
});

const PUBLIC_BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? "").replace(/\/$/, "");
const EXPIRES_SECONDS = 60 * 60;

export async function signMediaUrl(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  if (!PUBLIC_BASE || !url.startsWith(`${PUBLIC_BASE}/`)) return url;

  const path = url.slice(PUBLIC_BASE.length + 1);
  const target = new URL(
    `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET}/${path}`
  );
  target.searchParams.set("X-Amz-Expires", String(EXPIRES_SECONDS));

  const signed = await r2.sign(new Request(target, { method: "GET" }), {
    aws: { signQuery: true },
  });
  return signed.url;
}

const MEDIA_KEYS = ["image_url", "video_url", "audio_url", "pdf_url"] as const;

export async function signMedia<T extends Record<string, unknown>>(obj: T): Promise<T> {
  const copy: Record<string, unknown> = { ...obj };
  for (const key of MEDIA_KEYS) {
    if (typeof copy[key] === "string") {
      copy[key] = await signMediaUrl(copy[key] as string);
    }
  }
  return copy as T;
}