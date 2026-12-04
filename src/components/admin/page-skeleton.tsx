import { clsx } from "@/lib/clsx";

/**
 * What a back-office page looks like while its data loads (used by the
 * loading.tsx files under /admin). It mirrors the real layout, so the tab
 * answers the tap at once and nothing jumps when the content lands: one lead
 * figure with the rest beside it, sections on the page under a hairline,
 * thin ranked bars, and tables with a quiet header.
 */
export function PageSkeleton({
  summary = false,
  chart = false,
  lists = 0,
  form = false,
  toolbar = false,
  rows = 6,
  side = 0,
}: {
  /** The lead figure and the quiet row beside it (StatSummary). */
  summary?: boolean;
  /** A column chart under the figures. */
  chart?: boolean;
  /** Sections of ranked bars, side by side from a laptop up. */
  lists?: number;
  /** A form: grouped fields and a save button. */
  form?: boolean;
  /** A filter row above the table. */
  toolbar?: boolean;
  /** Table rows. */
  rows?: number;
  /** Lists stacked beside the table instead of above it (Overview). */
  side?: number;
}) {
  // Filters sit at the top of a plain list page, but just above the table
  // when figures or lists come first (Customers).
  const toolbarFirst = !(rows > 0 && (summary || lists > 0));
  return (
    <div role="status" className="flex flex-col gap-8">
      <span className="sr-only">Loading</span>
      <div className="flex flex-col gap-2">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-4 w-full max-w-md" />
      </div>

      {toolbar && toolbarFirst && <Toolbar />}

      {summary && (
        <div className="flex flex-col gap-6 border-b border-line pb-6 xl:flex-row xl:items-end xl:gap-14">
          <div>
            <div className="skeleton h-3.5 w-24" />
            <div className="skeleton mt-3 h-12 w-48" />
            <div className="skeleton mt-2.5 h-3 w-28" />
          </div>
          <div className="grid grid-cols-3 divide-x divide-line border-t border-line pt-4 xl:flex-1 xl:border-t-0 xl:pt-0">
            {[0, 1, 2].map((i) => (
              <div key={i} className="px-3 first:pl-0 sm:px-5">
                <div className="skeleton h-3 w-20" />
                <div className="skeleton mt-2.5 h-6 w-24" />
                <div className="skeleton mt-2 h-3 w-16" />
              </div>
            ))}
          </div>
        </div>
      )}

      {chart && (
        <div>
          <div className="skeleton h-4 w-64" />
          <div className="skeleton mt-2 h-3 w-48" />
          <div className="mt-6 flex h-40 items-end gap-1.5 border-b border-line-strong">
            {[52, 40, 58, 74, 42, 44, 47, 40, 36, 60, 70, 49, 44, 43, 34, 41, 66, 64, 54, 48, 43, 55, 52, 70, 78, 44].map((height, i) => (
              <div key={i} className="skeleton flex-1 rounded-b-none" style={{ height: `${height}%` }} />
            ))}
          </div>
        </div>
      )}

      {lists > 0 && (
        <div className={clsx("grid gap-x-14 gap-y-12", lists === 2 && "lg:grid-cols-2", lists >= 3 && "lg:grid-cols-3")}>
          {Array.from({ length: lists }, (_, i) => (
            <div key={i} className="border-t border-line/70 pt-7">
              <div className="skeleton h-4 w-40" />
              <div className="skeleton mt-2 h-3 w-28" />
              <div className="mt-6 flex flex-col gap-5">
                {[100, 72, 48, 30].map((width) => (
                  <div key={width}>
                    <div className="flex justify-between gap-4">
                      <div className="skeleton h-3.5 w-32" />
                      <div className="skeleton h-3.5 w-16" />
                    </div>
                    <div className="skeleton mt-2 h-1.5 rounded-full" style={{ width: `${width}%` }} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {form && (
        <div className="grid max-w-3xl gap-6">
          {[0, 1].map((group) => (
            <div key={group} className="flex flex-col gap-3">
              <div className="skeleton h-4 w-32" />
              <div className="grid gap-3 sm:grid-cols-2">
                {[0, 1].map((field) => (
                  <div key={field}>
                    <div className="skeleton h-3.5 w-24" />
                    <div className="skeleton mt-2 h-12" />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="skeleton h-12 w-40 rounded-full" />
        </div>
      )}

      {toolbar && !toolbarFirst && <Toolbar />}

      {rows > 0 && side === 0 && (
        <div className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-paper-raised">
          <div className="flex gap-6 border-b border-line-strong px-4 py-3">
            <div className="skeleton h-3 w-14" />
            <div className="skeleton h-3 w-16" />
            <div className="skeleton ml-auto h-3 w-12" />
          </div>
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex items-center gap-6 border-t border-line px-4 py-3.5 first:border-t-0">
              <div className="skeleton h-4 w-20" />
              <div className="skeleton h-4 flex-1" />
              <div className="skeleton h-4 w-16" />
            </div>
          ))}
        </div>
      )}

      {side > 0 && (
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
        <div className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-paper-raised">
          <div className="flex gap-6 border-b border-line-strong px-4 py-3">
            <div className="skeleton h-3 w-14" />
            <div className="skeleton h-3 w-16" />
            <div className="skeleton ml-auto h-3 w-12" />
          </div>
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex items-center gap-6 border-t border-line px-4 py-3.5 first:border-t-0">
              <div className="skeleton h-4 w-20" />
              <div className="skeleton h-4 flex-1" />
              <div className="skeleton h-4 w-16" />
            </div>
          ))}
        </div>
          </div>
          <div className="flex flex-col gap-8">
            {Array.from({ length: side }, (_, i) => (
              <div key={i}>
                <div className="skeleton h-4 w-36" />
                <div className="mt-3 flex flex-col divide-y divide-line border-t border-line">
                  {[0, 1, 2].map((row) => (
                    <div key={row} className="flex justify-between gap-4 py-3">
                      <div className="skeleton h-3.5 w-32" />
                      <div className="skeleton h-3.5 w-16" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Toolbar() {
  return (
    <div className="flex flex-wrap gap-2">
      <div className="skeleton h-10 w-72 rounded-full" />
      <div className="skeleton h-10 w-44 rounded-full" />
    </div>
  );
}
