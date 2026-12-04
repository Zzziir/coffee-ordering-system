"use client";

import { useActionState } from "react";
import { updateProfile, type AuthState } from "../actions";
import { Field } from "../fields";
import { textInputClass } from "@/components/text-input";
import type { Customer } from "@/lib/customer";
import { initialsOf } from "@/lib/avatar";
import { AvatarPicker } from "@/components/avatar-picker";
import { AuthSubmit } from "@/components/auth-submit";

/**
 * The whole profile on one page. From a laptop up it has two columns: how
 * you look (photo or colour) on the left, held in view while you scroll, and
 * your details on the right in two named groups. On a phone they stack.
 */
export function EditForm({ customer }: { customer: Customer }) {
  const [state, formAction] = useActionState<AuthState, FormData>(updateProfile, null);
  const name = `${customer.firstName} ${customer.lastName}`.trim();

  return (
    <form action={formAction} className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <section className="rounded-[var(--radius-xl)] border border-line bg-paper-raised p-6 shadow-[var(--shadow-card)] sm:p-7">
          <AvatarPicker initials={initialsOf(name)} url={customer.avatarUrl} color={customer.avatarColor} />
          <div className="mt-6 border-t border-line pt-5 text-center">
            <p className="truncate text-[16px] font-semibold text-ink">{name}</p>
            <p className="mt-0.5 truncate text-[13.5px] text-ink-soft">{customer.email}</p>
            <p className="mt-2 text-[12.5px] text-ink-faint">Your email is your login, so it stays put.</p>
          </div>
        </section>
      </aside>

      <div className="flex flex-col gap-8">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-[15px] font-semibold text-ink">About you</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="First name" htmlFor="firstName">
              <input id="firstName" name="firstName" required defaultValue={customer.firstName} autoComplete="given-name" className={textInputClass} />
            </Field>
            <Field label="Last name" htmlFor="lastName">
              <input id="lastName" name="lastName" required defaultValue={customer.lastName} autoComplete="family-name" className={textInputClass} />
            </Field>
            <Field label="Age" htmlFor="age" optional>
              <input id="age" name="age" type="number" min={13} max={120} inputMode="numeric" defaultValue={customer.age ?? ""} className={textInputClass} />
            </Field>
            <Field label="Mobile number" htmlFor="phone" optional>
              <input id="phone" name="phone" inputMode="tel" autoComplete="tel" placeholder="09XX XXX XXXX" defaultValue={customer.phone ?? ""} className={textInputClass} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3 border-t border-line pt-7">
          <legend className="sr-only">The fun stuff</legend>
          <p aria-hidden className="text-[15px] font-semibold text-ink">The fun stuff</p>
          <Field label="Favorite coffee flavor" htmlFor="favoriteFlavor" optional>
            <input id="favoriteFlavor" name="favoriteFlavor" placeholder="Spanish Latte, matcha, you name it" defaultValue={customer.favoriteFlavor ?? ""} className={textInputClass} />
          </Field>
        </fieldset>

        <div className="flex flex-col gap-3 border-t border-line pt-7">
          {state?.error && (
            <p role="alert" className="rounded-[var(--radius-sm)] bg-warn/10 px-4 py-3 text-[14px] text-warn">
              {state.error}
            </p>
          )}
          <AuthSubmit label="Save changes" pendingLabel="Saving…" />
        </div>
      </div>
    </form>
  );
}
