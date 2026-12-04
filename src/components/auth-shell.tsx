import Image from "next/image";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { clsx } from "@/lib/clsx";
import { Wordmark } from "./brand";
import { AnimatedThemeToggler } from "./animated-theme-toggler";
import { StackLink } from "./stack-navigation";

export type AuthPhoto = {
  src: string;
  alt: string;
  /** A short tag over the photo, such as "Craffé Rewards". */
  eyebrow: string;
  /** One line over the photo, from a laptop up. */
  line: string;
};

/**
 * The frame for the sign-in and sign-up pages: one of the shop's own photos
 * beside a calm, centred form. On a phone the photo is a band across the top
 * and the form rides up over it on a rounded sheet; from a laptop up the photo
 * is a framed panel on the right and the form has the left half to itself.
 * The form's parts rise in one after another as the page opens.
 */
export function AuthShell({
  photo,
  back,
  badge,
  children,
}: {
  photo: AuthPhoto;
  /** Where the back arrow goes; none on pages you start from. */
  back?: string;
  /** A chip beside the wordmark, such as "Barista view". */
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div data-stack-page className="flex min-h-[100dvh] flex-col bg-paper lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <figure className="relative h-[clamp(14rem,36dvh,22rem)] shrink-0 lg:order-2 lg:h-auto lg:p-3">
        <div className="relative size-full overflow-hidden bg-ink lg:sticky lg:top-3 lg:h-[calc(100dvh-1.5rem)] lg:rounded-[28px]">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="auth-photo object-cover"
          />
          {/* Shade at the top for the controls and at the foot for the line. */}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/0 via-40% to-black/60" />
          {/* A deeper pool of shade under the line, whatever the photo has there. */}
          <div
            aria-hidden
            className="absolute inset-0 hidden bg-[radial-gradient(120%_55%_at_0%_100%,rgb(0_0_0/0.6),transparent_70%)] lg:block"
          />

          {/* On a phone the controls sit on the photo; bright shots need more shade under them. */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent lg:hidden" />
          <div className="absolute inset-x-0 top-0 flex h-16 items-center justify-between px-3 text-white lg:hidden">
            <Brand back={back} badge={badge} onPhoto />
            <AnimatedThemeToggler className="bg-black/20 text-white! backdrop-blur-md hover:bg-black/30!" />
          </div>

          <figcaption className="absolute inset-x-0 bottom-0 hidden p-10 text-white lg:block xl:p-12">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[12.5px] font-medium backdrop-blur-md">
              {photo.eyebrow}
            </span>
            <p className="mt-4 max-w-md text-balance text-[28px] [text-shadow:0_1px_18px_rgb(0_0_0/0.35)] font-semibold leading-[1.15] tracking-[-0.02em] xl:text-[32px]">
              {photo.line}
            </p>
          </figcaption>
        </div>
      </figure>

      <div className="relative z-10 -mt-7 flex flex-1 flex-col rounded-t-[28px] bg-paper lg:mt-0 lg:min-h-[100dvh] lg:rounded-none">
        <header className="hidden h-20 shrink-0 items-center justify-between px-10 lg:flex">
          <Brand back={back} badge={badge} />
          <AnimatedThemeToggler />
        </header>
        <main className="flex flex-1 justify-center px-5 pb-12 pt-8 sm:px-8 lg:items-center lg:px-10 lg:pb-16 lg:pt-4">
          <div className="auth-rise w-full max-w-[400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

function Brand({ back, badge, onPhoto = false }: { back?: string; badge?: string; onPhoto?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      {back && (
        <StackLink
          href={back}
          direction="pop"
          aria-label="Back"
          className={clsx(
            "pressable tap-44 grid size-10 place-items-center rounded-full",
            onPhoto ? "bg-black/20 text-white backdrop-blur-md hover:bg-black/30" : "-ml-2.5 text-ink-soft hover:bg-paper-sunk hover:text-ink",
          )}
        >
          <CaretLeftIcon size={20} weight="bold" />
        </StackLink>
      )}
      <Wordmark className={clsx("text-[17px]", onPhoto ? "ml-1 text-white" : "text-ink")} />
      {badge && (
        <span
          className={clsx(
            "rounded-full px-2.5 py-1 text-[12px] font-medium",
            onPhoto ? "bg-white/15 text-white backdrop-blur-md" : "bg-paper-sunk text-ink-soft",
          )}
        >
          {badge}
        </span>
      )}
    </div>
  );
}
