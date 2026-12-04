"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { clsx } from "@/lib/clsx";

export type PopoverMenuItem = {
  label: string;
  icon?: ReactNode;
  /** A place to go: the item renders as a link. */
  href?: string;
  /** With href, marks the page you're on. */
  current?: boolean;
  /** Runs on pick; with href it runs before the navigation. */
  onSelect?: () => void;
  /** Destructive: listed last by the caller, and coloured only here. */
  danger?: boolean;
  /** Set apart from the items above by a rule, like Sign out. */
  separated?: boolean;
  disabled?: boolean;
};

/**
 * A short menu that drops from a button. Built on the browser's popover, which
 * sits in the top layer: a scroll box can't clip it, and Escape or a tap
 * outside closes it. Arrow keys move between items; closing returns focus to
 * the button. It scales in from the corner nearest its button.
 */
export function PopoverMenu({
  label,
  items,
  align = "end",
  buttonLabel,
  buttonClassName,
  buttonData,
  heading,
  menuClassName,
  children,
}: {
  /** The menu's accessible name. */
  label: string;
  items: PopoverMenuItem[];
  /** Which edge of the button the menu lines up with. */
  align?: "start" | "end";
  /** For an icon-only button. */
  buttonLabel?: string;
  buttonClassName: (open: boolean) => string;
  /** Read-only lines above the items, such as who is signed in. A link in
      it should carry role="menuitem", so arrow keys reach it. */
  heading?: ReactNode;
  /** Extra classes for the panel, such as a wider width. */
  menuClassName?: string;
  /** data-* attributes for the button, for a parent that finds it by them. */
  buttonData?: Record<`data-${string}`, string | undefined>;
  children: ReactNode;
}) {
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const itemsOf = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]:not(:disabled)") ?? []);

  const place = () => {
    const button = buttonRef.current;
    const menu = menuRef.current;
    if (!button || !menu) return;
    const rect = button.getBoundingClientRect();
    const width = menu.offsetWidth;
    const below = rect.bottom + 6;
    // Open upward when there's no room under the button.
    const up = below + menu.offsetHeight > window.innerHeight;
    const top = up ? rect.top - menu.offsetHeight - 6 : below;
    const left = align === "end" ? rect.right - width : rect.left;
    menu.style.top = `${Math.max(8, top)}px`;
    menu.style.left = `${Math.max(8, Math.min(left, window.innerWidth - width - 8))}px`;
    menu.style.transformOrigin = `${align === "end" ? "right" : "left"} ${up ? "bottom" : "top"}`;
  };

  const close = () => {
    try {
      menuRef.current?.hidePopover();
    } catch {}
  };

  const onToggle = (event: React.SyntheticEvent<HTMLDivElement>) => {
    const isOpen = (event.nativeEvent as ToggleEvent).newState === "open";
    setOpen(isOpen);
    if (isOpen) {
      place();
      itemsOf()[0]?.focus();
      // A fixed menu would drift from its button as the page scrolls; close it.
      window.addEventListener("scroll", close, { once: true, capture: true });
    } else if (menuRef.current?.contains(document.activeElement) || document.activeElement === document.body) {
      buttonRef.current?.focus();
    }
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const list = itemsOf();
    const at = list.indexOf(document.activeElement as HTMLElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      list[(at + step + list.length) % list.length]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      (event.key === "Home" ? list[0] : list.at(-1))?.focus();
    } else if (event.key === "Tab") {
      close();
    }
  };

  const itemClass = (item: PopoverMenuItem) =>
    clsx(
      "flex h-11 w-full items-center gap-2.5 rounded-[var(--radius-xs)] px-3 text-left text-[14px] font-medium outline-none transition-colors hover:bg-paper-sunk focus-visible:bg-paper-sunk disabled:opacity-50",
      item.danger ? "text-warn" : "text-ink",
      item.current && "bg-paper-sunk",
      item.separated && "relative mt-1.5 before:absolute before:inset-x-2 before:-top-1 before:h-px before:bg-line",
    );

  return (
    <>
      <button
        {...buttonData}
        ref={buttonRef}
        type="button"
        popoverTarget={id}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={buttonLabel}
        className={buttonClassName(open)}
      >
        {children}
      </button>
      <div
        ref={menuRef}
        id={id}
        popover="auto"
        role="menu"
        aria-label={label}
        onToggle={onToggle}
        onKeyDown={onKeyDown}
        // Following any link inside (the heading's too) closes the menu, so it
        // isn't left open over the next page.
        onClick={(event) => (event.target as HTMLElement).closest("a") && close()}
        className={clsx(
          "popover-menu fixed inset-auto m-0 min-w-48 rounded-[var(--radius-sm)] border border-line-strong bg-paper-raised p-1 text-ink shadow-[var(--shadow-pop)]",
          menuClassName,
        )}
      >
        {heading && <div className="border-b border-line px-3 pb-3 pt-2.5">{heading}</div>}
        {items.map((item) =>
          item.href ? (
            <Link
              key={item.label}
              href={item.href}
              role="menuitem"
              aria-current={item.current ? "page" : undefined}
              onClick={() => {
                close();
                item.onSelect?.();
              }}
              className={itemClass(item)}
            >
              {item.icon}
              {item.label}
            </Link>
          ) : (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                close();
                item.onSelect?.();
              }}
              className={itemClass(item)}
            >
              {item.icon}
              {item.label}
            </button>
          ),
        )}
      </div>
    </>
  );
}
