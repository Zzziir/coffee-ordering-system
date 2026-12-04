"use client";

import { DotsThreeIcon } from "@phosphor-icons/react";
import { clsx } from "@/lib/clsx";
import { PopoverMenu, type PopoverMenuItem } from "@/components/popover-menu";

export type RowMenuItem = Omit<PopoverMenuItem, "href" | "current"> & { onSelect: () => void };

/**
 * The "⋯" menu at the end of a table row, for actions a row needs now and
 * then. The label names the row ("Actions for Ana"), so a screen reader can
 * tell one row's menu from the next.
 */
export function RowMenu({ label, items }: { label: string; items: RowMenuItem[] }) {
  return (
    <PopoverMenu
      label={label}
      buttonLabel={label}
      items={items}
      buttonClassName={(open) =>
        clsx(
          "pressable tap-44 grid size-9 place-items-center rounded-full border text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink",
          open ? "border-coffee text-ink" : "border-line",
        )
      }
    >
      <DotsThreeIcon size={20} weight="bold" aria-hidden />
    </PopoverMenu>
  );
}
