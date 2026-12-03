import { SiteNav } from "@/components/site-nav";

/**
 * The menu renders per request (it's edited from the admin screen), so show
 * its shape straight away: title, search, categories and a grid of cards.
 */
export default function Loading() {
  return (
    <div role="status" className="flex min-h-[100dvh] flex-col">
      <span className="sr-only">Loading the menu</span>
      <SiteNav />
      <div className="mx-auto w-full max-w-[1280px] px-5 pt-10 lg:px-8 lg:pt-14">
        <h1 className="text-[clamp(2.4rem,5vw,3.5rem)] font-bold leading-[1.02] tracking-tight text-ink">
          The menu
        </h1>
        <div className="skeleton mt-4 h-5 w-full max-w-[44ch]" />
        <div className="skeleton mt-6 h-12 w-full max-w-md rounded-full" />
        <div className="mt-4 flex gap-2 overflow-hidden">
          {[96, 112, 132, 120, 92].map((width) => (
            <div key={width} className="skeleton h-11 shrink-0 rounded-full" style={{ width }} />
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-paper-raised">
              <div className="skeleton aspect-[4/3] rounded-none" />
              <div className="p-4">
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton mt-4 h-4 w-12" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
