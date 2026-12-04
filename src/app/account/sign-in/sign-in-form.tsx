"use client";

import { useActionState } from "react";
import { signIn, type AuthState } from "../actions";
import { Field } from "../fields";
import { PasswordInput, textInputClass } from "@/components/text-input";
import { AuthSubmit } from "@/components/auth-submit";

export function SignInForm({ next }: { next: string | null }) {
  const [state, formAction] = useActionState<AuthState, FormData>(signIn, null);

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-3">
      {next && <input type="hidden" name="next" value={next} />}

      <Field label="Email" htmlFor="email">
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          autoFocus
          placeholder="you@email.com"
          defaultValue={state?.email ?? ""}
          className={textInputClass}
        />
      </Field>

      <Field label="Password" htmlFor="password">
        <PasswordInput autoComplete="current-password" required />
      </Field>

      {state?.error && (
        <p
          role="alert"
          className="rounded-[var(--radius-sm)] bg-warn/10 px-4 py-3 text-[14px] text-warn"
        >
          {state.error}
        </p>
      )}

      <AuthSubmit label="Sign in" pendingLabel="Signing in…" />
    </form>
  );
}

