"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, PencilSimpleIcon, SignOutIcon } from "@phosphor-icons/react";
import { initialsOf, type AvatarColor } from "@/lib/avatar";
import { signOut } from "@/app/account/actions";
import { Avatar } from "./avatar";
import { PopoverMenu } from "./popover-menu";
import { SignOutDialog } from "./sign-out-dialog";

/**
 * A signed-in customer's avatar in the site header (laptop and up), opening
 * the same profile card the staff screens use: who they are, the way to their
 * account, editing their profile, and Sign out kept apart at the foot. On a
 * phone the Account tab goes straight to the account page instead.
 */
export function CustomerMenu({
  firstName,
  lastName,
  avatarUrl,
  avatarColor,
}: {
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  avatarColor: AvatarColor | null;
}) {
  const [asking, setAsking] = useState(false);
  const name = `${firstName} ${lastName}`.trim();
  const initials = initialsOf(name);

  return (
    <>
    <PopoverMenu
      label="Your account"
      buttonLabel={`Your account, ${firstName}`}
      menuClassName="w-72 rounded-[var(--radius-lg)] p-1.5"
      heading={
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Avatar initials={initials} url={avatarUrl} color={avatarColor} size={52} />
            <div className="min-w-0">
              <p className="truncate text-[15.5px] font-semibold text-ink">{name}</p>
              <p className="mt-1 inline-flex rounded-full bg-coffee-tint px-2.5 py-0.5 text-[12px] font-medium text-coffee">
                Craffé Rewards
              </p>
            </div>
          </div>
          <Link
            href="/account"
            role="menuitem"
            className="pressable group flex h-10 items-center justify-center gap-1.5 rounded-full bg-ink text-[13.5px] font-semibold text-paper outline-none focus-visible:ring-2 focus-visible:ring-coffee focus-visible:ring-offset-2"
          >
            View profile
            <ArrowRightIcon size={14} weight="bold" aria-hidden className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
          </Link>
        </div>
      }
      items={[
        {
          label: "Edit profile",
          href: "/account/edit",
          icon: <PencilSimpleIcon size={17} weight="regular" aria-hidden className="text-ink-soft" />,
        },
        {
          label: "Sign out",
          icon: <SignOutIcon size={17} weight="regular" aria-hidden className="text-ink-soft" />,
          onSelect: () => setAsking(true),
          separated: true,
        },
      ]}
      buttonClassName={(open) => `profile-avatar pressable tap-44 grid place-items-center rounded-full${open ? " is-open" : ""}`}
    >
      <Avatar initials={initials} url={avatarUrl} color={avatarColor} size={36} />
    </PopoverMenu>
    <SignOutDialog open={asking} onClose={() => setAsking(false)} signOut={signOut}>
      Your orders and stamps stay on your account for next time.
    </SignOutDialog>
    </>
  );
}
