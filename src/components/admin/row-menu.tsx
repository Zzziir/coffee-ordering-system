"use client";

import { useId, useRef, useState } from "react";
import { DotsThreeIcon } from "@phosphor-icons/react";
import { clsx } from "@/lib/clsx";

export type RowMenuItem = {
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  /** Destructive: listed last by the caller, and coloured only here. */
  danger?: boolean;
  disabled?: boolean;
};

/**
 * The "⋯" menu at the end of a table row, for actions a row needs now and
 * then. Built on the browser's popover, which sits in the top layer: the
 * table's scroll box can't clip it, and Escape or a tap outside closes it.
 * Arrow keys move between items; closing returns focus to the button.
 */
export function RowMenu({ label, items }: { label: string; items: RowMenuItem[] }) {
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const itemsOf = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]:not(:disabled)") ?? []);

  const place = () => {
    const button = buttonRef.current;
    const menu = menuRef.current;
    if (!button || !menu) return;
    const rect = button.getBoundingClientRect();
    const width = menu.offsetWidth;
    const below = rect.bottom + 6;
    // Open upward when there's no room under the row.
    const top = below + menu.offsetHeight > window.innerHeight ? rect.top - menu.offsetHeight - 6 : below;
    menu.style.top = `${Math.max(8, top)}px`;
    menu.style.left = `${Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8))}px`;
  };

  const onToggle = (event: React.SyntheticEvent<HTMLDivElement>) => {
    const isOpen = (event.nativeEvent as ToggleEvent).newState === "open";
    setOpen(isOpen);
    if (isOpen) {
      place();
      itemsOf()[0]?.focus();
      // A fixed menu would drift from its row as the page scrolls; close it.
      window.addEventListener("scroll", close, { once: true, capture: true });
    } else if (menuRef.current?.contains(document.activeElement) || document.activeElement === document.body) {
      buttonRef.current?.focus();
    }
  };

  const close = () => {
    try {
      menuRef.current?.hidePopover();
    } catch {}
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const list = itemsOf();
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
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

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={id}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        className={clsx(
          "pressable tap-44 grid size-9 place-items-center rounded-full border text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink",
          open ? "border-coffee text-ink" : "border-line",
        )}
      >
        <DotsThreeIcon size={20} weight="bold" aria-hidden />
      </button>
      <div
        ref={menuRef}
        id={id}
        popover="auto"
        role="menu"
        aria-label={label}
        onToggle={onToggle}
        onKeyDown={onKeyDown}
        className="fixed inset-auto m-0 min-w-48 rounded-[var(--radius-sm)] border border-line-strong bg-paper-raised p-1 text-ink shadow-[var(--shadow-pop)]"
      >
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            disabled={item.disabled}
            onClick={() => {
              close();
              item.onSelect();
            }}
            className={clsx(
              "flex h-11 w-full items-center gap-2.5 rounded-[var(--radius-xs)] px-3 text-left text-[14px] font-medium outline-none transition-colors hover:bg-paper-sunk focus-visible:bg-paper-sunk disabled:opacity-50",
              item.danger ? "text-warn" : "text-ink",
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}
