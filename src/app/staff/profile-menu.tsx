"use client";

import { useTransition } from "react";
import { SignOutIcon } from "@phosphor-icons/react";
import { clsx } from "@/lib/clsx";
import { PopoverMenu } from "@/components/popover-menu";
import { Spinner } from "@/components/pending-label";
import { signOut } from "./actions";

/**
 * Who's signed in, as one round avatar at the end of every work screen's bar,
 * in place of a name and a Sign out button side by side. The menu it opens
 * says who you are and holds the way off shift. Opening the menu and choosing
 * Sign out are two deliberate taps, so it no longer asks a third time.
 */
export function ProfileMenu({
  name,
  initials,
  detail,
}: {
  name: string;
  initials: string;
  /** Role and where, such as "Owner · All branches". */
  detail: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <PopoverMenu
      label={`${name}'s account`}
      buttonLabel={`Account: ${name}`}
      heading={
        <>
          <p className="truncate text-[14px] font-semibold text-ink">{name}</p>
          <p className="truncate text-[12.5px] text-ink-soft">{detail}</p>
        </>
      }
      items={[
        {
          label: pending ? "Signing out…" : "Sign out",
          icon: pending ? <Spinner className="size-4" /> : <SignOutIcon size={16} weight="bold" aria-hidden />,
          onSelect: () => startTransition(() => signOut()),
          disabled: pending,
        },
      ]}
      buttonClassName={(open) =>
        clsx(
          "profile-avatar pressable tap-44 grid size-10 place-items-center rounded-full bg-coffee-tint text-[13px] font-semibold text-coffee",
          open && "is-open",
        )
      }
    >
      {pending ? <Spinner className="size-4" /> : initials}
    </PopoverMenu>
  );
}
