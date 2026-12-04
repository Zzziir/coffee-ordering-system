"use client";

import { useState } from "react";
import { SignOutIcon } from "@phosphor-icons/react";
import { SignOutDialog } from "@/components/sign-out-dialog";
import { signOut } from "./actions";

/**
 * The last row of the account page's settings list, where people expect it,
 * in the warning colour. It asks before signing out, so a stray tap is safe.
 */
export function SignOutRow() {
  const [asking, setAsking] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="tap-dim flex min-h-14 w-full items-center gap-3.5 px-5 text-left text-[15px] font-medium text-warn transition-colors hover:bg-warn/5"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-warn/10">
          <SignOutIcon size={18} weight="bold" aria-hidden />
        </span>
        Sign out
      </button>
      <SignOutDialog open={asking} onClose={() => setAsking(false)} signOut={signOut}>
        Your orders and stamps stay on your account for next time.
      </SignOutDialog>
    </>
  );
}
