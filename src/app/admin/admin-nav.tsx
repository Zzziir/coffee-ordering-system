"use client";

import { Fragment } from "react";
import Link from "next/link";
import { CaretDownIcon } from "@phosphor-icons/react";
import { clsx } from "@/lib/clsx";
import { ADMIN_CONTAINER } from "@/components/admin/container";
import { PopoverMenu } from "@/components/popover-menu";
import { GROUPS, MORE, MORE_KEY, isInMore, useActivePlace, useNavPill } from "./nav-items";

/**
 * The places as one row under the header, below a landscape tablet (from
 * there the sidebar takes over). The same groups as the sidebar, split by
 * hairlines; a phone swipes the row. More drops a menu, and while you're on
 * one of its pages it takes that page's name and the pill.
 */
export function AdminNav() {
  const { active, light, onNavigate } = useActivePlace();
  const activeInMore = isInMore(active);
  const lit = activeInMore ? MORE_KEY : active;
  const { listRef, pillRef } = useNavPill(lit);

  return (
    <div className={clsx(ADMIN_CONTAINER, "lg:hidden")}>
      <nav
        ref={listRef}
        aria-label="Back office"
        className="nav-list group/nav no-scrollbar relative -mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-2"
      >
        <span ref={pillRef} aria-hidden className="nav-pill rounded-full" />

        {GROUPS.map((group, index) => (
          <Fragment key={group.label}>
            {index > 0 && <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-line-strong" />}
            {group.items.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                data-nav-key={href}
                data-lit={lit === href || undefined}
                aria-current={lit === href ? "page" : undefined}
                onClick={onNavigate(href)}
                className={tabClass(lit === href)}
              >
                {label}
              </Link>
            ))}
          </Fragment>
        ))}

        <PopoverMenu
          label="More pages"
          align="end"
          items={MORE.map(({ href, label, icon: Icon }) => ({
            href,
            label,
            icon: <Icon size={17} weight={href === active ? "fill" : "regular"} aria-hidden />,
            current: href === active,
            onSelect: () => light(href),
          }))}
          buttonData={{ "data-nav-key": MORE_KEY, "data-lit": activeInMore ? "" : undefined }}
          buttonClassName={(open) => clsx(tabClass(activeInMore), "gap-1.5", open && !activeInMore && "bg-paper-sunk")}
        >
          {MORE.find((item) => item.href === active)?.label ?? "More"}
          <CaretDownIcon size={13} weight="bold" aria-hidden />
        </PopoverMenu>
      </nav>
    </div>
  );
}

function tabClass(lit: boolean) {
  return clsx(
    "pressable tap-44 relative z-10 flex h-10 shrink-0 items-center rounded-full px-3 text-[14px] font-medium transition-colors duration-200",
    lit ? "text-paper" : "text-ink-soft hover:bg-paper-sunk hover:text-ink",
  );
}
