"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, GaugeIcon, SignOutIcon, StorefrontIcon } from "@phosphor-icons/react";
import type { AvatarColor } from "@/lib/avatar";
import { Avatar } from "@/components/avatar";
import { PopoverMenu } from "@/components/popover-menu";
import { SignOutDialog } from "@/components/sign-out-dialog";
import { signOut } from "./actions";

export type ProfileMenuProps = {
  name: string;
  initials: string;
  avatarUrl: string | null;
  avatarColor: AvatarColor | null;
  /** Role and where, such as "Owner · All branches". */
  detail: string;
  /** The other places this person can open from here. */
  places: { label: string; href: string; icon: "board" | "office" }[];
};

const PLACE_ICON = { board: StorefrontIcon, office: GaugeIcon };

/**
 * Who's signed in, as their avatar at the end of every work screen's bar. It
 * opens a small profile card: photo, name and role, the way to their profile,
 * the other half of the app, and Sign out kept apart at the foot, which asks
 * before it ends the session.
 */
export function ProfileMenu({ name, initials, avatarUrl, avatarColor, detail, places }: ProfileMenuProps) {
  const [asking, setAsking] = useState(false);

  return (
    <>
    <PopoverMenu
      label={`${name}'s account`}
      buttonLabel={`Account: ${name}`}
      menuClassName="w-72 rounded-[var(--radius-lg)] p-1.5"
      heading={
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Avatar initials={initials} url={avatarUrl} color={avatarColor} size={52} />
            <div className="min-w-0">
              <p className="truncate text-[15.5px] font-semibold text-ink">{name}</p>
              <p className="mt-1 inline-flex max-w-full truncate rounded-full bg-paper-sunk px-2.5 py-0.5 text-[12px] font-medium text-ink-soft">
                {detail}
              </p>
            </div>
          </div>
          <Link
            href="/staff/profile"
            role="menuitem"
            className="pressable group flex h-10 items-center justify-center gap-1.5 rounded-full bg-ink text-[13.5px] font-semibold text-paper outline-none focus-visible:ring-2 focus-visible:ring-coffee focus-visible:ring-offset-2"
          >
            View profile
            <ArrowRightIcon size={14} weight="bold" aria-hidden className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
          </Link>
        </div>
      }
      items={[
        ...places.map(({ label, href, icon }) => {
          const Icon = PLACE_ICON[icon];
          return { label, href, icon: <Icon size={17} weight="regular" aria-hidden className="text-ink-soft" /> };
        }),
        {
          label: "Sign out",
          icon: <SignOutIcon size={17} weight="regular" aria-hidden className="text-ink-soft" />,
          onSelect: () => setAsking(true),
          separated: places.length > 0,
        },
      ]}
      buttonClassName={(open) => `profile-avatar pressable tap-44 grid place-items-center rounded-full${open ? " is-open" : ""}`}
    >
      <Avatar initials={initials} url={avatarUrl} color={avatarColor} size={40} />
    </PopoverMenu>
    <SignOutDialog open={asking} onClose={() => setAsking(false)} signOut={signOut}>
      {name}, you&apos;ll need to sign in again to get back to the board.
    </SignOutDialog>
    </>
  );
}
