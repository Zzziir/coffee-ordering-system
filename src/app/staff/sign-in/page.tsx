import { redirect } from "next/navigation";
import { AuthShell, type AuthPhoto } from "@/components/auth-shell";
import { GoogleButton } from "@/components/google-button";
import { getStaffMember, safeLandingPath } from "@/lib/staff";
import { signInWithGoogle } from "../actions";
import { SignInForm } from "./sign-in-form";

export const dynamic = "force-dynamic";

// Why someone was sent back here: a Google sign-in that failed or wasn't on
// the roster (app/auth/callback/route.ts), or a customer who wandered into the
// back office (app/admin/layout.tsx).
const NOTICES: Record<string, string> = {
  google: "Google sign-in didn't go through. Please try again.",
  "not-staff": "That Google account isn't set up for a Craffé branch.",
  "staff-only":
    "This area is for Craffé staff. Sign in with your staff account to continue.",
};

const PHOTO: AuthPhoto = {
  src: "/brand/team.jpg",
  alt: "The Craffé crew outside the shop",
  eyebrow: "For the Craffé team",
  line: "Every order for your branch, the moment it comes in.",
};

export default async function StaffSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const notice = error ? NOTICES[error] : undefined;

  // Already on shift — don't make them sign in twice.
  const staff = await getStaffMember();
  if (staff) redirect(safeLandingPath(staff, next ?? null));

  return (
    <AuthShell photo={PHOTO} badge="Staff">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.025em] text-ink lg:text-[32px]">Sign in</h1>
        <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">
          Use the account for your branch. You&apos;ll only see orders placed
          there.
        </p>

        {notice && (
          <p
            role="alert"
            className="mt-5 rounded-[var(--radius-sm)] bg-warn/10 px-4 py-3 text-[14px] text-warn"
          >
            {notice}
          </p>
        )}

        <GoogleButton action={signInWithGoogle} next={next ?? null} />
        <SignInForm next={next ?? null} />
    </AuthShell>
  );
}
