"use client";

import { useActionState } from "react";
import { updateProfile, type AuthState } from "../actions";
import { Field } from "../fields";
import { textInputClass } from "@/components/text-input";
import type { Customer } from "@/lib/customer";
import { initialsOf } from "@/lib/avatar";
import { AvatarPicker } from "@/components/avatar-picker";
import { AuthSubmit } from "@/components/auth-submit";

export function EditForm({ customer }: { customer: Customer }) {
  const [state, formAction] = useActionState<AuthState, FormData>(
    updateProfile,
    null,
  );

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-3">
      <section className="mb-5 rounded-[var(--radius-xl)] border border-line bg-paper-raised p-6">
        <AvatarPicker
          initials={initialsOf(`${customer.firstName} ${customer.lastName}`)}
          url={customer.avatarUrl}
          color={customer.avatarColor}
        />
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Field label="First name" htmlFor="firstName">
          <input
            id="firstName"
            name="firstName"
            required
            defaultValue={customer.firstName}
            autoComplete="given-name"
            className={textInputClass}
          />
        </Field>
        <Field label="Last name" htmlFor="lastName">
          <input
            id="lastName"
            name="lastName"
            required
            defaultValue={customer.lastName}
            autoComplete="family-name"
            className={textInputClass}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Age" htmlFor="age" optional>
          <input
            id="age"
            name="age"
            type="number"
            min={13}
            max={120}
            inputMode="numeric"
            defaultValue={customer.age ?? ""}
            className={textInputClass}
          />
        </Field>
        <Field label="Mobile number" htmlFor="phone" optional>
          <input
            id="phone"
            name="phone"
            inputMode="tel"
            autoComplete="tel"
            placeholder="09XX XXX XXXX"
            defaultValue={customer.phone ?? ""}
            className={textInputClass}
          />
        </Field>
      </div>

      <Field label="Favorite coffee flavor" htmlFor="favoriteFlavor" optional>
        <input
          id="favoriteFlavor"
          name="favoriteFlavor"
          placeholder="Spanish Latte, matcha, you name it"
          defaultValue={customer.favoriteFlavor ?? ""}
          className={textInputClass}
        />
      </Field>

      {state?.error && (
        <p
          role="alert"
          className="rounded-[var(--radius-sm)] bg-warn/10 px-4 py-3 text-[14px] text-warn"
        >
          {state.error}
        </p>
      )}

      <AuthSubmit label="Save changes" pendingLabel="Saving…" />
    </form>
  );
}
