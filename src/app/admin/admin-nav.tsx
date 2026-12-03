"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "motion/react";
import {
  ChartBarIcon,
  ChartLineUpIcon,
  ForkKnifeIcon,
  IdentificationBadgeIcon,
  ReceiptIcon,
  TentIcon,
  TrayIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import { clsx } from "@/lib/clsx";
import { ADMIN_CONTAINER } from "@/components/admin/container";

/**
 * Eight places in three named groups, so the row reads as a few chunks rather
 * than one long list. Logging an order is an action, not a place, so it lives
 * in the header as a button (see layout.tsx) instead of hiding at the row's end.
 */
const GROUPS = [
  {
    label: "Money",
    tabs: [
      { href: "/admin", label: "Overview", icon: ChartLineUpIcon },
      { href: "/admin/sales", label: "Sales", icon: ChartBarIcon },
      { href: "/admin/orders", label: "Transactions", icon: ReceiptIcon },
    ],
  },
  {
    label: "People",
    tabs: [
      { href: "/admin/customers", label: "Customers", icon: UsersThreeIcon },
      { href: "/admin/inquiries", label: "Inquiries", icon: TrayIcon },
      { href: "/admin/team", label: "Team", icon: IdentificationBadgeIcon },
    ],
  },
  {
    label: "Setup",
    tabs: [
      { href: "/admin/menu", label: "Menu", icon: ForkKnifeIcon },
      { href: "/admin/events", label: "Events", icon: TentIcon },
    ],
  },
];

/** Logging an order is the header button's job, so no tab lights up for it. */
const LOG_ORDER = "/admin/orders/new";

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  if (pathname.startsWith(LOG_ORDER)) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNav() {
  const pathname = usePathname();

  return (
    // The lit pill slides to the tab you open, so the move reads as one place
    // changing rather than two tabs blinking. Reduced motion jumps it instead.
    <MotionConfig reducedMotion="user">
      {/* One line at every width: a phone swipes it; from a tablet up it fits,
          because icons only join in once there is room (lg). */}
      <nav
        aria-label="Back office"
        className={clsx(ADMIN_CONTAINER, "no-scrollbar flex items-center gap-1 overflow-x-auto pb-2")}
      >
        {GROUPS.map((group, index) => (
          <Fragment key={group.label}>
            {index > 0 && <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-line-strong" />}
            <span className="hidden shrink-0 pl-1 pr-0.5 text-[12px] font-medium text-ink-faint xl:inline">
              {group.label}
            </span>
            {group.tabs.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "pressable tap-44 group relative isolate flex h-10 shrink-0 items-center gap-2 rounded-full px-3 text-[14px] font-medium transition-colors duration-200 lg:px-4",
                    active ? "text-paper" : "text-ink-soft hover:bg-paper-sunk hover:text-ink",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-pill"
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-full bg-ink"
                      transition={{ type: "spring", duration: 0.32, bounce: 0.12 }}
                    />
                  )}
                  <Icon
                    size={17}
                    weight={active ? "fill" : "regular"}
                    aria-hidden
                    className="hidden transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover:-rotate-8 motion-safe:group-hover:scale-110 lg:block"
                  />
                  {label}
                </Link>
              );
            })}
          </Fragment>
        ))}
      </nav>
    </MotionConfig>
  );
}
