"use client";

import { useState, type ComponentProps } from "react";
import { FadersHorizontalIcon } from "@phosphor-icons/react";
import { clsx } from "@/lib/clsx";
import { Sheet } from "@/components/sheet";
import { FilterSelect } from "./filter-select";

/**
 * The filters you reach for now and then, behind one button, so the bar keeps
 * only what a page is opened for (the period and a search). The button counts
 * what's on; the chips beside it (drawn by the page) say which. Each select
 * still applies the moment it changes, and lives in the URL like the rest.
 */
export function MoreFilters({
  filters,
  activeCount,
}: {
  filters: ComponentProps<typeof FilterSelect>[];
  /** How many of these filters are set. */
  activeCount: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={clsx(
          "pressable tap-44 inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13.5px] font-semibold text-ink transition-colors",
          activeCount > 0 ? "border-coffee/60 bg-coffee-tint/50" : "border-line bg-paper-raised",
        )}
      >
        <FadersHorizontalIcon size={16} weight="bold" aria-hidden />
        Filters
        {activeCount > 0 && <span className="tabular-nums">· {activeCount}</span>}
      </button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        labelledBy="more-filters-title"
        placement="responsive"
        className="max-w-md rounded-t-[var(--radius-xl)] bg-paper p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-[var(--radius-xl)]"
      >
        <span aria-hidden className="mx-auto -mt-3 mb-3 block h-1.5 w-10 rounded-full bg-line-strong sm:hidden" />
        <h2 id="more-filters-title" className="text-[18px] font-bold tracking-tight text-ink">
          Filters
        </h2>
        <p className="mt-1 text-[14px] text-ink-soft">Each one applies as soon as you pick it.</p>
        <div className="mt-5 flex flex-col gap-3 [&>label]:h-12 [&>label]:justify-between [&_select]:max-w-none">
          {filters.map((filter) => (
            <FilterSelect key={filter.name} {...filter} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="pressable mt-6 h-12 w-full rounded-full bg-ink text-[15px] font-semibold text-paper"
        >
          Done
        </button>
      </Sheet>
    </>
  );
}
