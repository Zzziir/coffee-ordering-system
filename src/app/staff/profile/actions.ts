"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getStaffMember, isAdmin, type StaffHome } from "@/lib/staff";
import { isAvatarColor } from "@/lib/avatar";
import { pruneAvatars, uploadAvatar } from "@/lib/avatar-upload";

export type ProfileState = { ok: true; at: number } | { error: string } | null;

const MAX_NAME = 60;

/**
 * Save a teammate's own profile: their name, photo or colour, and (for admins)
 * what signing in opens. Staff have no update policy of their own (owners
 * manage the roster in Team), so this writes on the service role, and only
 * ever to the row of the person signed in. Role and branch are not touched.
 */
export async function saveStaffProfile(_previous: ProfileState, formData: FormData): Promise<ProfileState> {
  const staff = await getStaffMember();
  if (!staff) redirect("/staff/sign-in?next=/staff/profile");

  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  if (!name || name.length > MAX_NAME) return { error: `Please enter a name, up to ${MAX_NAME} characters.` };

  const color = formData.get("avatarColor");
  const requestedHome = formData.get("home");
  const home: StaffHome | null =
    isAdmin(staff) && (requestedHome === "admin" || requestedHome === "board") ? requestedHome : staff.home;

  let avatarUrl = staff.avatarUrl;
  let keep: string | null | undefined; // undefined: leave the photos alone
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const uploaded = await uploadAvatar(staff.id, photo);
    if ("error" in uploaded) return uploaded;
    avatarUrl = uploaded.url;
    keep = uploaded.path;
  } else if (formData.get("removePhoto") === "1") {
    avatarUrl = null;
    keep = null;
  }

  const { error } = await supabaseAdmin()
    .from("staff")
    .update({ name, avatar_url: avatarUrl, avatar_color: isAvatarColor(color) ? color : null, home })
    .eq("id", staff.id);
  if (error) return { error: "Could not save your profile. Please try again." };

  if (keep !== undefined) await pruneAvatars(staff.id, keep);
  // Every work screen's bar shows this avatar and name; refresh them all.
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now() };
}
