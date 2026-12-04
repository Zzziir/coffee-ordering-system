import { supabaseAdmin } from "./supabase/admin";
import { AVATAR_BUCKET, MAX_AVATAR_BYTES } from "./avatar";

/**
 * Profile photos, for staff and customers alike. Every call runs on the
 * service role, so callers must already have checked who is signed in and
 * pass only that person's own id: it is the folder their photos live in.
 */

const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "image/avif"]);

/** Upload a new photo into the owner's folder; returns its public URL and path. */
export async function uploadAvatar(
  ownerId: string,
  file: File,
): Promise<{ url: string; path: string } | { error: string }> {
  if (!ALLOWED.has(file.type)) return { error: "Please choose a JPG, PNG or WebP photo." };
  if (file.size > MAX_AVATAR_BYTES) return { error: "Please choose a photo under 2 MB." };

  const ext = file.type.split("/")[1]!.replace("jpeg", "jpg");
  const path = `${ownerId}/${Date.now()}.${ext}`;
  const storage = supabaseAdmin().storage.from(AVATAR_BUCKET);
  const { error } = await storage.upload(path, file, { contentType: file.type });
  if (error) return { error: "Could not upload your photo. Please try again." };
  return { url: storage.getPublicUrl(path).data.publicUrl, path };
}

/**
 * Remove the owner's photos except `keep`. Called only after the profile row
 * points at the new photo (or at none), so a failed save never loses the
 * photo still in use. Best effort: a leftover file is harmless.
 */
export async function pruneAvatars(ownerId: string, keep: string | null = null) {
  const storage = supabaseAdmin().storage.from(AVATAR_BUCKET);
  const { data } = await storage.list(ownerId);
  const stale = (data ?? []).map((file) => `${ownerId}/${file.name}`).filter((path) => path !== keep);
  if (stale.length) await storage.remove(stale);
}
