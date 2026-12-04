import { redirect } from "next/navigation";
import { AuthShell, type AuthPhoto } from "@/components/auth-shell";
import { getCustomer } from "@/lib/customer";
import { GoogleButton } from "@/components/google-button";
import { signInWithGoogle } from "../actions";
import { SignInForm } from "./sign-in-form";
import { StackLink } from "@/components/stack-navigation";

export const dynamic = "force-dynamic";

// Why a Google sign-in bounced back here (see app/auth/callback/route.ts).
const GOOGLE_ERRORS: Record<string, string> = {
  google: "Google sign-in didn't go through. Please try again.",
  "not-customer": "That account isn't set up as a Craffe customer.",
};

const PHOTO: AuthPhoto = {
  src: "/brand/sign-dusk.jpg",
  alt: "The Craffé sign lit up at dusk",
  eyebrow: "Craffé Rewards",
  line: "Your stamps are right where you left them.",
};

export default async function CustomerSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; check?: string; error?: string }>;
}) {
  const { next, check, error } = await searchParams;
  const googleError = error ? GOOGLE_ERRORS[error] : undefined;

  // Already signed in — no need to ask again.
  const customer = await getCustomer();
  if (customer) redirect(next?.startsWith("/account") ? next : "/account");

  return (
    <AuthShell photo={PHOTO} back="/">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.025em] text-ink lg:text-[32px]">
          Welcome back
        </h1>
        <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">
          Sign in to see your orders and your rewards.
        </p>

        {check && (
          <p className="mt-5 rounded-[var(--radius-sm)] bg-coffee-tint/60 px-4 py-3 text-[14px] text-ink">
            Check your inbox to confirm your email, then sign in.
          </p>
        )}

        {googleError && (
          <p
            role="alert"
            className="mt-5 rounded-[var(--radius-sm)] bg-warn/10 px-4 py-3 text-[14px] text-warn"
          >
            {googleError}
          </p>
        )}

        <GoogleButton action={signInWithGoogle} next={next ?? null} />
        <SignInForm next={next ?? null} />

        <p className="mt-8 text-center text-[14.5px] text-ink-soft">
          New to Craffé?{" "}
          <StackLink
            href={next ? `/account/sign-up?next=${encodeURIComponent(next)}` : "/account/sign-up"}
          direction="push"
            className="tap-dim font-semibold text-coffee"
          >
            Create an account
          </StackLink>
        </p>
    </AuthShell>
  );
}
