"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOptimisticPath } from "@/lib/use-optimistic-path";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BagIcon, ListIcon, XIcon, ArrowRightIcon, UserIcon, GaugeIcon } from "@phosphor-icons/react";
import { Wordmark } from "./brand";
import { useCart } from "./cart-provider";
import { BranchChip } from "./branch-picker";
import { useAccountNav } from "./use-account-nav";
import { InstallPrompt } from "./pwa/install-prompt";
import { LightCord } from "@/components/light-cord";
import { CustomerMenu } from "./customer-menu";
import { clsx } from "@/lib/clsx";
import { Sheet } from "./sheet";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/story", label: "Our Story" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteNav() {
  const pathname = usePathname();
  // The links light up on tap, before the next page has loaded.
  const { path, onNavigate } = useOptimisticPath();
  const { count, hydrated } = useCart();
  const account = useAccountNav();
  const accountHref = account.isCustomer ? "/account" : "/account/sign-in";
  const [open, setOpen] = useState(false);

  // Close the mobile menu on route change.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <nav className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 lg:px-8">
        <Link href="/" aria-label="Craffé home" className="wordmark-wave pressable tap-44 shrink-0">
          <Wordmark wave className="text-[20px] text-ink" />
        </Link>

        {/* Desktop links — a centred flex-1 column so they live in the gap
            between the wordmark and the right cluster and can never overlap
            them; hidden below lg, where there isn't room and the hamburger
            takes over. */}
        <ul className="hidden flex-1 items-center justify-center gap-8 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={onNavigate(l.href)}
                className={clsx(
                  "tap-dim relative text-[15px] font-medium transition-colors duration-150",
                  isActive(path, l.href)
                    ? "text-ink"
                    : "text-ink-soft hover:text-ink",
                )}
              >
                {l.label}
                {isActive(path, l.href) && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute -bottom-1.5 left-0 h-0.5 w-full rounded-full bg-coffee"
                    transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right cluster. Below lg the bag and account live in the tab bar
            (components/mobile-tab-bar) and the overlay menu, so the header
            keeps only the branch chip and the hamburger. */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Only appears once a branch is chosen — it's the way to switch. */}
          <BranchChip />

          {/* Theme toggle sits on every breakpoint so it's reachable without
              opening the mobile menu. */}
          <LightCord />

          <Link
            href="/cart"
            aria-label={`Bag, ${hydrated ? count : 0} items`}
            className="pressable tap-44 relative hidden size-10 place-items-center rounded-full text-ink hover:bg-paper-sunk lg:grid"
          >
            <BagIcon size={22} weight="regular" />
            <span
              className={clsx(
                "absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-coffee px-1 text-[11px] font-bold leading-5 text-paper-raised transition-all duration-200",
                hydrated && count > 0 ? "scale-100 opacity-100" : "scale-75 opacity-0",
              )}
            >
              {hydrated ? count : 0}
            </span>
          </Link>

          {account.isAdmin && (
            <Link
              href="/admin"
              aria-label="Admin"
              className="pressable tap-44 hidden size-10 place-items-center rounded-full text-ink hover:bg-paper-sunk lg:grid"
            >
              <GaugeIcon size={22} weight="regular" />
            </Link>
          )}

          {account.isCustomer && account.firstName ? (
            <span className="hidden lg:block">
              <CustomerMenu
                firstName={account.firstName}
                lastName={account.lastName ?? ""}
                avatarUrl={account.avatarUrl}
                avatarColor={account.avatarColor}
              />
            </span>
          ) : (
            <Link
              href={accountHref}
              aria-label={account.isCustomer ? "Your account" : "Sign in"}
              className="pressable tap-44 hidden size-10 place-items-center rounded-full text-ink hover:bg-paper-sunk lg:grid"
            >
              <UserIcon size={22} weight="regular" />
            </Link>
          )}

          <Link
            href="/menu"
            className="pressable hidden h-11 items-center gap-1.5 rounded-full bg-ink pl-5 pr-4 text-[15px] font-semibold text-paper lg:inline-flex"
          >
            Order now
            <ArrowRightIcon size={17} weight="bold" />
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="pressable -mr-1.5 grid size-11 place-items-center rounded-full text-ink hover:bg-paper-sunk lg:hidden"
          >
            <ListIcon size={24} weight="bold" />
          </button>
        </div>
      </nav>
      </header>

      {/* Mobile menu: a page sheet over the site, swiped down or closed with
          the X. It's a <dialog> in the top layer, so the blurred header can't
          trap it. */}
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        label="Menu"
        className="flex h-[calc(100dvh-max(env(safe-area-inset-top),0.75rem))] flex-col rounded-t-[var(--radius-xl)] bg-paper"
  >
        <span aria-hidden className="mx-auto mt-2.5 block h-1.5 w-10 shrink-0 rounded-full bg-line-strong" />
        <div className="flex h-16 items-center justify-between px-5">
          <Wordmark className="text-[20px] text-ink" />
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="pressable -mr-1.5 grid size-11 place-items-center rounded-full text-ink hover:bg-paper-sunk"
          >
            <XIcon size={24} weight="bold" />
          </button>
        </div>
        <ul className="flex min-h-0 flex-col overflow-y-auto px-5 pt-2">
          {LINKS.map((l, i) => (
            <motion.li
              key={l.href}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 + i * 0.05, duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            >
              <Link
                href={l.href}
                className={clsx(
                  "tap-dim block py-2 text-[28px] font-bold tracking-tight",
                  isActive(pathname, l.href) ? "text-coffee" : "text-ink",
                )}
              >
                {l.label}
              </Link>
            </motion.li>
          ))}

          <motion.li
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 + LINKS.length * 0.05, duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="mt-2 border-t border-line/70 pt-2"
          >
            <Link
              href={accountHref}
              className={clsx(
                "tap-dim flex items-center gap-3 py-2 text-[28px] font-bold tracking-tight",
                isActive(pathname, "/account") ? "text-coffee" : "text-ink",
              )}
            >
              <UserIcon size={26} weight="bold" />
              {account.isCustomer ? "Account" : "Sign in"}
            </Link>
          </motion.li>

          {account.isAdmin && (
            <motion.li
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 + (LINKS.length + 1) * 0.05, duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            >
              <Link
                href="/admin"
                className={clsx(
                  "tap-dim flex items-center gap-3 py-2 text-[28px] font-bold tracking-tight",
                  isActive(pathname, "/admin") ? "text-coffee" : "text-ink",
                )}
              >
                <GaugeIcon size={26} weight="bold" />
                Admin
              </Link>
            </motion.li>
          )}
        </ul>
        <div className="mt-auto flex flex-col gap-3 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <InstallPrompt />
          <Link
            href="/menu"
            className="pressable flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-[16px] font-semibold text-paper"
          >
            Order now
            <ArrowRightIcon size={18} weight="bold" />
          </Link>
        </div>
      </Sheet>
    </>
  );
}
