"use client";

import { useActionState, useEffect } from "react";
import { GaugeIcon, StorefrontIcon } from "@phosphor-icons/react";
import { clsx } from "@/lib/clsx";
import { haptic } from "@/lib/haptics";
import type { AvatarColor } from "@/lib/avatar";
import type { StaffHome } from "@/lib/staff";
import { AvatarPicker } from "@/components/avatar-picker";
import { AuthSubmit } from "@/components/auth-submit";
import { textInputClass } from "@/components/text-input";
import { saveStaffProfile, type ProfileState } from "./actions";

const HOMES: { value: StaffHome; label: string; hint: string; icon: typeof GaugeIcon }[] = [
  { value: "board", label: "Barista board", hint: "Orders as they come in", icon: StorefrontIcon },
  { value: "admin", label: "Back office", hint: "Sales, menu and team", icon: GaugeIcon },
];

export function StaffProfileForm({
  name,
  initials,
  avatarUrl,
  avatarColor,
  home,
  canChooseHome,
}: {
  name: string;
  initials: string;
  avatarUrl: string | null;
  avatarColor: AvatarColor | null;
  home: StaffHome | null;
  canChooseHome: boolean;
}) {
  const [state, formAction] = useActionState<ProfileState, FormData>(saveStaffProfile, null);
  const saved = state && "ok" in state;

  useEffect(() => {
    if (saved) haptic("confirm");
  }, [saved, state]);

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-8">
      <section className="rounded-[var(--radius-xl)] border border-line bg-paper-raised p-6 sm:p-7">
        <AvatarPicker initials={initials} url={avatarUrl} color={avatarColor} />
      </section>

      <section className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-[14px] font-medium text-ink">
          Your name
        </label>
        <input id="name" name="name" required maxLength={60} defaultValue={name} autoComplete="name" className={textInputClass} />
        <p className="text-[13px] text-ink-faint">Shown on the board, on orders you log and in Team.</p>
      </section>

      {canChooseHome && (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-[14px] font-medium text-ink">When you sign in, open</legend>
          <div className="grid grid-cols-2 gap-3">
            {HOMES.map(({ value, label, hint, icon: Icon }) => (
              <label key={value} className="group relative cursor-pointer">
                <input
                  type="radio"
                  name="home"
                  value={value}
                  defaultChecked={(home ?? "board") === value}
                  className="peer sr-only"
                />
                <span
                  className={clsx(
                    "pressable flex h-full flex-col gap-3 rounded-[var(--radius-lg)] border border-line bg-paper-raised p-4 transition-[border-color,background-color,box-shadow] duration-200",
                    "hover:border-line-strong peer-checked:border-coffee peer-checked:bg-coffee-tint/50 peer-checked:shadow-[0_0_0_1px_var(--color-coffee)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-coffee",
                  )}
                >
                  <Icon size={22} weight="duotone" className="text-coffee" aria-hidden />
                  <span>
                    <span className="block text-[15px] font-semibold text-ink">{label}</span>
                    <span className="block text-[13px] text-ink-soft">{hint}</span>
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-3">
        {state && "error" in state && (
          <p role="alert" className="rounded-[var(--radius-sm)] bg-warn/10 px-4 py-3 text-[14px] text-warn">
            {state.error}
          </p>
        )}
        <p role="status" className={clsx("text-center text-[14px] font-medium text-ready transition-opacity", saved ? "opacity-100" : "opacity-0")}>
          {saved ? "Saved. Your profile is up to date." : " "}
        </p>
        <AuthSubmit label="Save changes" pendingLabel="Saving…" />
      </div>
    </form>
  );
}
