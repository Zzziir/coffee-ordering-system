import { createServerSupabase } from "./supabase/server";
import { isAvatarColor, type AvatarColor } from "./avatar";

/**
 * The person on the other side of the counter — a guest who signed up so their
 * orders and their loyalty stickers follow them.
 *
 * Like staff (see ./staff), the `profiles` table is the identity and Supabase
 * Auth is only the credential. An account can be authenticated and still have no
 * profile — a staff login, say — so every check here fails closed.
 */

export type Customer = {
  id: string;
  firstName: string;
  lastName: string;
  age: number | null;
  favoriteFlavor: string | null;
  phone: string | null;
  email: string;
  avatarUrl: string | null;
  avatarColor: AvatarColor | null;
};

/** The signed-in customer, or null if nobody is signed in as one. */
export async function getCustomer(): Promise<Customer | null> {
  const supabase = await createServerSupabase();

  // getUser revalidates the JWT with Supabase rather than trusting the cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, age, favorite_flavor, phone, email, avatar_url, avatar_color")
    .eq("id", user.id)
    .maybeSingle();
  if (!data) return null;

  return {
    id: data.id,
    firstName: data.first_name,
    lastName: data.last_name,
    age: data.age,
    favoriteFlavor: data.favorite_flavor,
    phone: data.phone,
    email: data.email,
    avatarUrl: data.avatar_url,
    avatarColor: isAvatarColor(data.avatar_color) ? data.avatar_color : null,
  };
}

/**
 * Land a `?next=` hop only if it stays on a known internal page: the account
 * area, or an order the customer just placed (the "save your stamps" prompt
 * signs them in and returns them to their order). Anything else falls back to
 * the account page, so this can never bounce to an external URL.
 */
export function safeNext(next: string | null): string {
  if (next && (next.startsWith("/account") || /^\/order\/[\w-]+$/.test(next))) {
    return next;
  }
  return "/account";
}
