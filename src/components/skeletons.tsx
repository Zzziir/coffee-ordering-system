import { Wordmark } from "./brand";
import { WORK_ACTIONS, WORK_BAR } from "./admin/container";
import { clsx } from "@/lib/clsx";

/**
 * Loading shapes for the customer and staff pages (their loading.tsx files).
 * Each one matches the page it stands in for, so the page appears the moment
 * it's tapped and fills in without a jump. The sheen is `.skeleton` in
 * globals.css (still under reduced motion).
 */

export function Bone({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div aria-hidden className={clsx("skeleton", className)} style={style} />;
}

/** Announces itself once to screen readers, then shows the shape. */
export function SkeletonPage({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" className={clsx("flex min-h-[100dvh] flex-col", className)}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** The staff screens' top bar: wordmark left, cord and avatar right. */
export function WorkBarSkeleton() {
  return (
    <header className="border-b border-line/70">
      <div className={WORK_BAR}>
        <Wordmark className="text-[18px] text-ink" />
        <div className={WORK_ACTIONS}>
          <Bone className="hidden h-10 w-44 rounded-full sm:block" />
          <Bone className="size-10 rounded-full" />
        </div>
      </div>
    </header>
  );
}

/** Sign-in and sign-up: the photo, then the form. */
export function AuthSkeleton({ label }: { label: string }) {
  return (
    <SkeletonPage label={label} className="bg-paper lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="h-[clamp(14rem,36dvh,22rem)] lg:order-2 lg:h-auto lg:p-3">
        <Bone className="size-full rounded-none lg:h-[calc(100dvh-1.5rem)] lg:rounded-[28px]" />
      </div>
      <div className="relative z-10 -mt-7 flex flex-1 justify-center rounded-t-[28px] bg-paper px-5 pt-8 lg:mt-0 lg:items-center lg:rounded-none">
        <div className="w-full max-w-[400px]">
          <Bone className="h-8 w-52" />
          <Bone className="mt-3 h-4 w-full" />
          <Bone className="mt-8 h-14 rounded-full" />
          <Bone className="mt-6 h-3 w-24 mx-auto" />
          <Bone className="mt-6 h-12" />
          <Bone className="mt-3 h-12" />
          <Bone className="mt-5 h-14 rounded-full" />
        </div>
      </div>
    </SkeletonPage>
  );
}

/** A profile form: avatar card, then fields. */
export function ProfileFormSkeleton() {
  return (
    <>
      <div className="mt-8 flex flex-col items-center gap-4 rounded-[var(--radius-xl)] border border-line bg-paper-raised p-6 sm:flex-row">
        <Bone className="size-[104px] shrink-0 rounded-full" />
        <div className="flex gap-2.5">
          {Array.from({ length: 6 }, (_, i) => (
            <Bone key={i} className="size-9 rounded-full" />
          ))}
        </div>
      </div>
      <Bone className="mt-8 h-4 w-24" />
      <Bone className="mt-2 h-12" />
      <Bone className="mt-6 h-4 w-32" />
      <Bone className="mt-2 h-12" />
      <Bone className="mt-8 h-14 rounded-full" />
    </>
  );
}
