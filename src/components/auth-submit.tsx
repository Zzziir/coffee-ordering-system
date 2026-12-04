"use client";

import { useFormStatus } from "react-dom";
import { PendingLabel, Spinner } from "./pending-label";

/**
 * The dark submit button of the sign-in and sign-up forms. While the form is
 * on its way, the label hands over to a spinner and the busy wording, and the
 * button holds still and full strength (no fading out, which reads as broken).
 */
export function AuthSubmit({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="pressable mt-3 flex h-14 w-full items-center justify-center rounded-full bg-ink text-[16px] font-semibold text-paper shadow-[0_1px_0_rgb(255_255_255/0.08)_inset,0_8px_20px_-10px_rgb(0_0_0/0.45)] transition-shadow hover:shadow-[0_1px_0_rgb(255_255_255/0.08)_inset,0_12px_26px_-12px_rgb(0_0_0/0.55)] disabled:cursor-progress"
    >
      <PendingLabel
        pending={pending}
        idle={label}
        busy={
          <>
            <Spinner className="size-[18px]" />
            {pendingLabel}
          </>
        }
      />
    </button>
  );
}
