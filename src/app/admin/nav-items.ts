"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Icon } from "@phosphor-icons/react";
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

export type NavItem = { href: string; label: string; icon: Icon };

/**
 * The back office's places, in a few named chunks rather than one long list.
 * The six visited most stay in view; the two set up once in a while (events
 * and the team roster) wait under More. Logging an order is an action, not a
 * place, so it is a button in the header (see layout.tsx).
 */
export const GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Money",
    items: [
      { href: "/admin", label: "Overview", icon: ChartLineUpIcon },
      { href: "/admin/sales", label: "Sales", icon: ChartBarIcon },
      { href: "/admin/orders", label: "Transactions", icon: ReceiptIcon },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/admin/customers", label: "Customers", icon: UsersThreeIcon },
      { href: "/admin/inquiries", label: "Inquiries", icon: TrayIcon },
    ],
  },
  {
    label: "Setup",
    items: [{ href: "/admin/menu", label: "Menu", icon: ForkKnifeIcon }],
  },
];

export const MORE: NavItem[] = [
  { href: "/admin/events", label: "Events", icon: TentIcon },
  { href: "/admin/team", label: "Team", icon: IdentificationBadgeIcon },
];

/** The key the More control answers to in the indicator. */
export const MORE_KEY = "more";

const ALL = [...GROUPS.flatMap((group) => group.items), ...MORE];

/** Logging an order is the header button's job, so no place lights up for it. */
const LOG_ORDER = "/admin/orders/new";

function placeFor(pathname: string): string | null {
  if (pathname.startsWith(LOG_ORDER)) return null;
  const match = ALL.find(({ href }) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`),
  );
  return match?.href ?? null;
}

export const isInMore = (href: string | null) => MORE.some((item) => item.href === href);

/**
 * Which place is lit. A tap lights its place at once, while the page is still
 * loading, so the nav answers the finger rather than the network. The URL
 * takes over once it changes.
 */
export function useActivePlace() {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ href: string; from: string } | null>(null);
  const active = pending?.from === pathname ? pending.href : placeFor(pathname);

  const light = (href: string) => setPending({ href, from: pathname });
  const onNavigate = (href: string) => (event: React.MouseEvent) => {
    // A new tab or window leaves this page where it is.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    light(href);
  };

  return { active, light, onNavigate };
}

/**
 * The lit pill behind the active place. One element that glides between
 * places on a CSS transform, so it stays smooth while the next page loads
 * (a JS-driven shared layout animation drops frames exactly then).
 *
 * Mark the list `group/nav relative`, each place `data-nav-key`, and give
 * the pill `nav-pill`. Before the first measure the active place paints its
 * own background (see globals.css), so the server render is never unlit.
 */
export function useNavPill(target: string | null) {
  const listRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const pill = pillRef.current;
    if (!list || !pill) return;

    const place = () => {
      const el = target ? list.querySelector<HTMLElement>(`[data-nav-key="${target}"]`) : null;
      // Hidden (the other layout, or a closed More) leaves the pill out.
      if (!el || el.offsetParent === null) {
        pill.style.opacity = "0";
        return;
      }
      pill.style.opacity = "1";
      pill.style.width = `${el.offsetWidth}px`;
      pill.style.height = `${el.offsetHeight}px`;
      pill.style.transform = `translate(${el.offsetLeft}px, ${el.offsetTop}px)`;
      if (list.scrollWidth > list.clientWidth) el.scrollIntoView({ block: "nearest", inline: "nearest" });
    };

    place();
    if (!list.hasAttribute("data-ready")) {
      // Settle the first position before transitions switch on, so the pill
      // starts where it belongs instead of sliding in from the corner.
      pill.getBoundingClientRect();
      list.setAttribute("data-ready", "");
    }

    // Fonts loading, the window resizing or crossing into the other layout
    // all move the places; follow them.
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [target]);

  return { listRef, pillRef };
}
