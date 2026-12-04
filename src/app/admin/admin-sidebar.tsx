"use client";

import { useState } from "react";
import Link from "next/link";
import { CaretDownIcon, DotsThreeCircleIcon } from "@phosphor-icons/react";
import { Wordmark } from "@/components/brand";
import { clsx } from "@/lib/clsx";
import { GROUPS, MORE, MORE_KEY, isInMore, useActivePlace, useNavPill, type NavItem } from "./nav-items";

/**
 * The back office's places down the left edge, from a landscape tablet up,
 * where the width can spare it and every tab no longer has to squeeze into
 * one row. Three named groups keep the list to a glance; More opens in place
 * for the pages set up now and then, and stays open while you're on one.
 */
export function AdminSidebar() {
  const { active, onNavigate } = useActivePlace();
  const activeInMore = isInMore(active);
  // Open from the start when you land on one of its pages.
  const [moreOpen, setMoreOpen] = useState(activeInMore);
  // A closed More hands the pill to its own row, so you still see where you are.
  const lit = activeInMore && !moreOpen ? MORE_KEY : active;
  const { listRef, pillRef } = useNavPill(lit);

  const link = (item: NavItem) => (
    <SidebarLink key={item.href} item={item} lit={lit === item.href} onClick={onNavigate(item.href)} />
  );

  return (
    <aside className="sticky top-0 hidden h-[100dvh] w-56 shrink-0 flex-col border-r border-line/70 lg:flex xl:w-60">
      {/* Same height and rule as the header beside it, so they read as one line. */}
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-line/70 px-5">
        <Link href="/admin" onClick={onNavigate("/admin")} className="pressable tap-44 flex items-center gap-2.5">
          <Wordmark className="text-[18px] text-ink" />
          <span className="rounded-full bg-paper-sunk px-2.5 py-1 text-[12px] font-medium text-ink-soft">Admin</span>
        </Link>
      </div>

      <nav
        ref={listRef}
        aria-label="Back office"
        className="nav-list group/nav no-scrollbar relative flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-5"
      >
        <span ref={pillRef} aria-hidden className="nav-pill rounded-[var(--radius-sm)]" />

        {GROUPS.map((group, index) => (
          <div key={group.label} className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-[12px] font-medium text-ink-faint">{group.label}</p>
            {group.items.map(link)}

            {index === GROUPS.length - 1 && (
              <>
                <button
                  type="button"
                  data-nav-key={MORE_KEY}
                  data-lit={lit === MORE_KEY || undefined}
                  aria-expanded={moreOpen}
                  aria-controls="admin-more"
                  onClick={() => setMoreOpen((open) => !open)}
                  className={clsx(rowClass(lit === MORE_KEY), "w-full")}
                >
                  {/* Shut on one of its pages, the row stands in for that page. */}
                  <MoreFace item={lit === MORE_KEY ? MORE.find((item) => item.href === active) : undefined} />
                  <CaretDownIcon
                    size={14}
                    weight="bold"
                    aria-hidden
                    className={clsx(
                      "transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none",
                      moreOpen && "rotate-180",
                    )}
                  />
                </button>
                {/* Opens in place by growing its row from nothing; the links
                    inside can't be reached while it's shut. */}
                <div
                  id="admin-more"
                  inert={!moreOpen}
                  className={clsx(
                    "grid transition-[grid-template-rows,opacity] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none",
                    moreOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="flex min-h-0 flex-col gap-1 overflow-hidden pl-3">{MORE.map(link)}</div>
                </div>
              </>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
}

function SidebarLink({ item, lit, onClick }: { item: NavItem; lit: boolean; onClick: React.MouseEventHandler }) {
  const { href, label, icon: Icon } = item;
  return (
    <Link
      href={href}
      data-nav-key={href}
      data-lit={lit || undefined}
      aria-current={lit ? "page" : undefined}
      onClick={onClick}
      className={clsx(rowClass(lit), "group")}
    >
      <Icon
        size={18}
        weight={lit ? "fill" : "regular"}
        aria-hidden
        className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover:-rotate-8 motion-safe:group-hover:scale-110"
      />
      {label}
    </Link>
  );
}

/** Rows sit above the pill; the lit one only turns its text light. */
function rowClass(lit: boolean) {
  return clsx(
    "pressable tap-44 relative z-10 flex h-10 shrink-0 items-center gap-3 rounded-[var(--radius-sm)] px-3 text-[14px] font-medium transition-colors duration-200",
    lit ? "text-paper" : "text-ink-soft hover:bg-paper-sunk hover:text-ink",
  );
}

function MoreFace({ item }: { item?: NavItem }) {
  const Icon = item?.icon ?? DotsThreeCircleIcon;
  return (
    <>
      <Icon size={18} weight={item ? "fill" : "regular"} aria-hidden />
      <span className="flex-1 text-left">{item?.label ?? "More"}</span>
    </>
  );
}
