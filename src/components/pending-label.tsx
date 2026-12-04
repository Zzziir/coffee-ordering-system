import { clsx } from "@/lib/clsx";

/** A small arc that turns while something is on its way. Inherits currentColor. */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={clsx("animate-spin [animation-duration:700ms]", className)}
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2.5" />
      <path d="M21.5 12A9.5 9.5 0 0 0 12 2.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

const face =
  "col-start-1 row-start-1 flex items-center justify-center gap-2.5 transition-[opacity,filter,transform] duration-200 ease-[var(--ease-out)] motion-reduce:transform-none";

/**
 * A button's label that hands over to its busy label in place: both share one
 * grid cell, so the button keeps its width, and they cross with a short blur
 * so the swap reads as one label changing rather than two blinking.
 */
export function PendingLabel({
  pending,
  idle,
  busy,
}: {
  pending: boolean;
  idle: React.ReactNode;
  busy: React.ReactNode;
}) {
  return (
    <span className="grid">
      <span aria-hidden={pending} className={clsx(face, pending && "-translate-y-2 opacity-0 blur-[3px]")}>
        {idle}
      </span>
      <span aria-hidden={!pending} className={clsx(face, !pending && "translate-y-2 opacity-0 blur-[3px]")}>
        {busy}
      </span>
    </span>
  );
}
