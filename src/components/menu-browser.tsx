"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { PlusIcon, BagIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import {
  itemsByCategory,
  getItem,
  isAvailableAt,
  peso,
  type MenuItem,
  type MenuData,
} from "@/lib/menu";
import { CustomizeSheet } from "./customize-sheet";
import { ItemThumb } from "./item-thumb";
import { useCart } from "./cart-provider";
import { clsx } from "@/lib/clsx";
import { haptic } from "@/lib/haptics";
import type { BranchId } from "@/lib/types";

export function MenuBrowser({
  menu,
  serverBranchId,
}: {
  menu: MenuData;
  /** The branch the server drew the menu for, until the browser's own loads. */
  serverBranchId: BranchId | null;
}) {
  const params = useSearchParams();
  const { addLine, count, subtotal, hydrated, branchId: storedBranchId } = useCart();
  // Same answer on the server and the first client paint, so the grid doesn't
  // reflow when the cart wakes up.
  const branchId = hydrated ? storedBranchId : serverBranchId;

  // Availability is per branch: a drink sold out at this store drops from the
  // menu here but stays live at the other. Before a branch is chosen, the gate
  // is up, so we fall back to the master switch.
  const categories = menu.categories.filter((c) =>
    menu.items.some((i) => i.categoryId === c.id && isAvailableAt(i, branchId)),
  );

  const [active, setActive] = useState(categories[0]?.id ?? "");
  const [query, setQuery] = useState("");

  const available = useMemo(
    () => menu.items.filter((i) => isAvailableAt(i, branchId)),
    [menu.items, branchId],
  );
  // One "favourites" row up top instead of a badge on every fourth card: when a
  // quarter of the menu is marked special, nothing stands out.
  const favourites = available.filter((i) => i.signature);
  const searching = query.trim().length > 0;
  const matches = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    const categoryName = new Map(menu.categories.map((c) => [c.id, c.name]));
    return available.filter((item) => {
      const haystack = fold(
        `${item.name} ${item.description ?? ""} ${categoryName.get(item.categoryId) ?? ""}`,
      );
      return words.every((word) => haystack.includes(word));
    });
  }, [query, available, menu.categories]);
  const [sheetItem, setSheetItem] = useState<MenuItem | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Deep-link: /menu?item=spanish-latte opens that item's sheet.
  useEffect(() => {
    const id = params.get("item");
    if (id) {
      const item = getItem(menu, id);
      if (item && isAvailableAt(item, branchId)) setSheetItem(item);
    }
  }, [params, menu, branchId]);

  // Track which section is in view to highlight the tab.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target instanceof HTMLElement) {
          setActive(visible.target.dataset.cat!);
        }
      },
      { rootMargin: "-160px 0px -55% 0px", threshold: [0.01, 0.2] },
    );
    Object.values(sectionRefs.current).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    tabRefs.current[active]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [active]);

  const scrollToCat = useCallback((id: string) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <>
      {/* Search: 70 items across 10 categories is too many to browse for one
          thing. It filters the menu already on the page; no request. */}
      <div className="mx-auto max-w-[1280px] px-5 pt-6 lg:px-8">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-md">
          <label htmlFor="menu-search" className="sr-only">
            Search the menu
          </label>
          <MagnifyingGlassIcon
            size={18}
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
          />
          <input
            id="menu-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${available.length} drinks and snacks`}
            autoComplete="off"
            enterKeyHint="search"
            className="h-12 w-full rounded-full border border-line bg-paper-raised pl-11 pr-12 text-[16px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-coffee [&::-webkit-search-cancel-button]:hidden"
          />
          {searching && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="pressable tap-44 absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:text-ink"
            >
              <XIcon size={15} weight="bold" />
            </button>
          )}
        </form>
      </div>

      {/* Category rail */}
      <div
        hidden={searching}
        className="sticky top-[72px] z-30 mt-3 border-b border-line/70 bg-paper/90 backdrop-blur-md"
      >
        <div className="no-scrollbar mx-auto flex max-w-[1280px] gap-2 overflow-x-auto px-5 py-2.5 lg:px-8">
          {categories.map((c) => (
            <button
              key={c.id}
              ref={(el) => {
                tabRefs.current[c.id] = el;
              }}
              onClick={() => scrollToCat(c.id)}
              className={clsx(
                "pressable h-11 shrink-0 rounded-full px-4 text-[14px] font-medium transition-colors duration-200",
                active === c.id
                  ? "bg-ink text-paper"
                  : "bg-paper-sunk text-ink-soft hover:text-ink",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Sections */}
      <div className="mx-auto max-w-[1280px] px-5 pb-32 pt-4 lg:px-8">
        {searching && (
          <section aria-labelledby="menu-results" className="pt-4">
            <h2
              id="menu-results"
              aria-live="polite"
              className="text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-ink"
            >
              {matches.length === 0
                ? "Nothing matches"
                : `${matches.length} ${matches.length === 1 ? "match" : "matches"}`}
            </h2>
            {matches.length === 0 ? (
              <p className="mt-2 text-[15px] text-ink-soft">
                No drinks or snacks have &ldquo;{query.trim()}&rdquo; in their name.{" "}
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="tap-dim font-semibold text-coffee"
                >
                  Show the whole menu
                </button>
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {matches.map((item) => (
                  <MenuCard key={item.id} item={item} onOpen={setSheetItem} />
                ))}
              </div>
            )}
          </section>
        )}

        {favourites.length > 0 && (
          <section hidden={searching} aria-labelledby="menu-favourites" className="pt-4">
            <h2
              id="menu-favourites"
              className="text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-ink"
            >
              Craffé favourites
            </h2>
            <div className="no-scrollbar -mx-5 mt-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-1 lg:-mx-8 lg:scroll-px-8 lg:px-8">
              {favourites.map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  onOpen={setSheetItem}
                  className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[calc(25%-12px)]"
                />
              ))}
            </div>
          </section>
        )}

        {categories.map((cat) => {
          const items = itemsByCategory(menu, cat.id).filter((i) =>
            isAvailableAt(i, branchId),
          );
          return (
            <section
              key={cat.id}
              hidden={searching}
              data-cat={cat.id}
              ref={(el) => {
                sectionRefs.current[cat.id] = el;
              }}
              className="scroll-mt-36 pt-10"
            >
              <div className="flex items-baseline justify-between">
                <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-ink">
                  {cat.name}
                </h2>
                {cat.note && (
                  <span className="text-[13.5px] text-ink-faint">{cat.note}</span>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {items.map((item) => (
                  <MenuCard key={item.id} item={item} onOpen={setSheetItem} />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Live cart bar */}
      <AnimatePresence>
        {hydrated && count > 0 && (
          <motion.div
            className="fixed inset-x-0 bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom))] z-40 px-4 pb-3 lg:bottom-0 lg:pb-4"
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          >
            <Link
              href="/cart"
              className="pressable mx-auto flex h-14 max-w-md items-center justify-between rounded-full bg-ink pl-5 pr-3 text-paper shadow-[var(--shadow-pop)]"
            >
              <span className="flex items-center gap-2.5 text-[15px] font-medium">
                <span className="grid size-6 place-items-center rounded-full bg-paper/20 text-[13px] font-bold tabular-nums">
                  {count}
                </span>
                View bag
              </span>
              <span className="flex items-center gap-2 rounded-full bg-paper/15 py-2 pl-4 pr-3 text-[15px] font-semibold tabular-nums">
                {peso(subtotal)}
                <BagIcon size={18} weight="fill" />
              </span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      <CustomizeSheet
        menu={menu}
        item={sheetItem}
        onClose={() => setSheetItem(null)}
        onAdd={(payload) => {
          addLine(payload);
          haptic("confirm");
          setSheetItem(null);
        }}
      />
    </>
  );
}

/** Lowercase with accents dropped, so "frappe" finds "Frappé". */
function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function MenuCard({
  item,
  onOpen,
  className,
}: {
  item: MenuItem;
  onOpen: (item: MenuItem) => void;
  className?: string;
}) {
  return (
    <button
      onClick={() => onOpen(item)}
      className={clsx(
        "pressable menu-card group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-paper-raised text-left",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <ItemThumb item={item} iconClassName="size-14" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15.5px] font-semibold leading-tight text-ink">{item.name}</h3>
        {item.description && (
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">
            {item.description}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-[16px] font-semibold text-ink">{peso(item.price)}</span>
          <span className="pressable grid size-9 place-items-center rounded-full border border-line-strong text-ink transition-colors duration-150 group-hover:border-coffee group-hover:bg-coffee group-hover:text-paper-raised">
            <PlusIcon size={18} weight="bold" />
          </span>
        </div>
      </div>
    </button>
  );
}
