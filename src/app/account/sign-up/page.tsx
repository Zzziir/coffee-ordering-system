import { redirect } from "next/navigation";
import { AuthShell, type AuthPhoto } from "@/components/auth-shell";
import { getCustomer } from "@/lib/customer";
import { GoogleButton } from "@/components/google-button";
import { signInWithGoogle } from "../actions";
import { SignUpForm } from "./sign-up-form";
import { StackLink } from "@/components/stack-navigation";

export const dynamic = "force-dynamic";

const PHOTO: AuthPhoto = {
  src: "/brand/hero-drinks.jpg",
  alt: "Three Craffé drinks on the counter",
  eyebrow: "Craffé Rewards",
  line: "Two stamps on the house, the day you join.",
};

export default async function CustomerSignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  const customer = await getCustomer();
  if (customer) redirect(next?.startsWith("/account") ? next : "/account");

  return (
    <AuthShell photo={PHOTO} back="/account/sign-in">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.025em] text-ink lg:text-[32px]">
          Join Craffé Rewards
        </h1>
        <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">
          Start with 2 free stamps, then earn one for every drink. Your free
          coffee is closer from day one.
        </p>

        <GoogleButton action={signInWithGoogle} next={next ?? null} />
        <SignUpForm next={next ?? null} />

        <p className="mt-8 text-center text-[14.5px] text-ink-soft">
          Already have an account?{" "}
          <StackLink
            href={next ? `/account/sign-in?next=${encodeURIComponent(next)}` : "/account/sign-in"}
          direction="pop"
            className="tap-dim font-semibold text-coffee"
          >
            Sign in
          </StackLink>
        </p>
    </AuthShell>
  );
}
