import { clsx } from "@/lib/clsx";

/**
 * What a back-office page looks like while its data loads (used by the
 * loading.tsx files under /admin). It mirrors the real layout, so the tab
 * answers the tap at once and nothing jumps when the content lands.
 */
export function PageSkeleton({
  tiles = 0,
  panels = 0,
  toolbar = false,
  rows = 6,
}: {
  /** Stat tiles across the top. */
  tiles?: number;
  /** Side-by-side panels (charts, lists) under the tiles. */
  panels?: number;
  /** A filter row above the table. */
  toolbar?: boolean;
  /** Table rows. */
  rows?: number;
}) {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Loading</span>
      <div className="flex flex-col gap-2">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-4 w-full max-w-md" />
      </div>

      {tiles > 0 && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: tiles }, (_, i) => (
            <div key={i} className="rounded-[var(--radius-md)] border border-line bg-paper-raised p-4">
              <div className="skeleton h-3.5 w-24" />
              <div className="skeleton mt-3 h-6 w-28" />
              <div className="skeleton mt-2 h-3 w-16" />
            </div>
          ))}
        </div>
      )}

      {panels > 0 && (
        <div className={clsx("grid gap-6", panels > 1 && "lg:grid-cols-2")}>
          {Array.from({ length: panels }, (_, i) => (
            <div key={i} className="skeleton h-56 rounded-[var(--radius-md)]" />
          ))}
        </div>
      )}

      {toolbar && (
        <div className="flex flex-wrap gap-2">
          <div className="skeleton h-10 w-72 rounded-full" />
          <div className="skeleton h-10 w-44 rounded-full" />
        </div>
      )}

      {rows > 0 && (
        <div className="overflow-hidden rounded-[var(--radius-md)] border border-line">
          <div className="h-10 bg-paper-sunk" />
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex items-center gap-6 border-t border-line bg-paper-raised px-4 py-3.5">
              <div className="skeleton h-4 w-20" />
              <div className="skeleton h-4 flex-1" />
              <div className="skeleton h-4 w-16" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
