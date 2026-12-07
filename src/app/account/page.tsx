import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRightIcon,
  CameraIcon,
  CoffeeIcon,
  GiftIcon,
  PencilSimpleIcon,
  ReceiptIcon,
} from "@phosphor-icons/react/dist/ssr";
import { SiteHeader } from "@/components/site-header";
import { StampCard } from "@/components/stamp-card";
import { ActiveOrders } from "@/components/active-orders";
import { RewardUnlockModal } from "@/components/reward-unlock-modal";
import { getCustomer } from "@/lib/customer";
import { listCustomerOrders } from "@/lib/store";
import { computeLoyalty, getLoyaltyProfile } from "@/lib/loyalty";
import { getMenu } from "@/lib/menu-store";
import { drinkStickers } from "@/lib/menu";
import { SignOutRow } from "./sign-out-button";
import { StackLink } from "@/components/stack-navigation";
import { Avatar } from "@/components/avatar";
import { AVATAR_COLORS, DEFAULT_AVATAR_COLOR } from "@/lib/avatar";
import { OrderRow } from "./order-row";

export const dynamic = "force-dynamic";

/** How many past orders the account page shows; the rest are on /account/orders. */
const RECENT_ORDERS = 5;

export default async function AccountPage() {
  const customer = await getCustomer();
  // proxy.ts already gates this route; this is the belt-and-braces check.
  if (!customer) redirect("/account/sign-in?next=/account");

  const [orders, loyaltyProfile, menu] = await Promise.all([
    listCustomerOrders(customer.id),
    getLoyaltyProfile(customer.id),
    getMenu(),
  ]);
  const loyalty = computeLoyalty(loyaltyProfile, orders, menu);

  // Active = still on its way (not yet picked up). These lead the page and live
  // in their own section; history keeps the picked-up ones so nothing doubles.
  const activeOrders = orders.filter((o) => o.status !== "completed");
  const pastOrders = orders.filter((o) => o.status === "completed");

  // Stamps not yet credited: an in-progress order earns them at pickup. Shown
  // as "on the way" so the card previews what's coming.
  const pendingStamps = activeOrders.reduce(
    (total, o) => total + Math.max(0, drinkStickers(menu, o.items) - o.rewardQty),
    0,
  );

  const initials = `${customer.firstName[0] ?? ""}${customer.lastName[0] ?? ""}`.toUpperCase();
  const band = AVATAR_COLORS[customer.avatarColor ?? DEFAULT_AVATAR_COLOR];

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <SiteHeader back="/" showBag={false} title="Account" wide />

      <main data-stack-page className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 pt-6 lg:px-8 lg:pt-10">
        {/* Who you are: a soft band in your own avatar colour, your photo
            over its edge, and the way to change any of it right beside. */}
        <section className="relative overflow-hidden rounded-[var(--radius-xl)] border border-line bg-paper-raised shadow-[var(--shadow-card)]">
          <div
            aria-hidden
            className="h-20 sm:h-24"
            style={{
              backgroundImage: `linear-gradient(120deg, color-mix(in srgb, ${band.from} 30%, transparent), color-mix(in srgb, ${band.to} 14%, transparent))`,
            }}
          />
          <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:gap-5 sm:px-7 sm:pb-6">
            <StackLink
              href="/account/edit"
              direction="push"
              aria-label="Change your photo"
              className="pressable group relative -mt-11 w-fit shrink-0 rounded-full sm:-mt-12"
            >
              <Avatar initials={initials} url={customer.avatarUrl} color={customer.avatarColor} size={88} className="ring-4 ring-paper-raised" />
              <span className="absolute bottom-0.5 right-0.5 grid size-8 place-items-center rounded-full border border-line bg-paper-raised text-ink shadow-[var(--shadow-pop)] transition-transform duration-200 group-hover:scale-110">
                <CameraIcon size={15} weight="bold" aria-hidden />
              </span>
            </StackLink>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[26px] font-bold leading-tight tracking-tight text-ink lg:text-[30px]">
                Hi, {customer.firstName}
              </h1>
              <p className="mt-0.5 truncate text-[14.5px] text-ink-soft">{customer.email}</p>
            </div>
            <StackLink
              href="/account/edit"
              direction="push"
              className="hover-ghost pressable inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-line-strong bg-paper px-5 text-[14.5px] font-semibold text-ink"
            >
              <PencilSimpleIcon size={16} weight="bold" aria-hidden />
              Edit profile
            </StackLink>
          </div>
        </section>

        {/* At-a-glance stats */}
        <div className="mt-6 grid grid-cols-3 gap-3 lg:mt-8 lg:gap-4">
          <Stat icon={<ReceiptIcon size={18} weight="fill" />} value={orders.length} label="Orders" />
          <Stat icon={<CoffeeIcon size={18} weight="fill" />} value={loyalty.stamps} label="Stamps" />
          <Stat icon={<GiftIcon size={18} weight="fill" />} value={loyalty.free} label="Free drinks" />
        </div>

        {/* Celebrate once a picked-up order completes a card (once per account) */}
        <RewardUnlockModal
          earnedRewards={loyalty.earnedRewards}
          celebrated={loyalty.celebrated}
          free={loyalty.free}
        />

        {/* Active orders lead, full width, since they're time-sensitive. */}
        {activeOrders.length > 0 && (
          <div className="mt-6 lg:mt-8">
            <ActiveOrders initial={activeOrders} />
          </div>
        )}

        {/* A balanced pair: the rewards card and order history share the row at
            equal width, so neither side out-weighs the other. */}
        <div className="mt-6 grid gap-5 lg:mt-8 lg:grid-cols-2 lg:items-start lg:gap-6">
          <StampCard stamps={loyalty.stamps} free={loyalty.free} pending={pendingStamps} />

          <section className="rounded-[var(--radius-lg)] border border-line bg-paper-raised p-5 shadow-[var(--shadow-card)] lg:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-ink">Order history</h2>
              {pastOrders.length > 0 && (
                <span className="text-[13px] text-ink-soft">
                  {pastOrders.length} {pastOrders.length === 1 ? "order" : "orders"}
                </span>
              )}
            </div>

            {orders.length === 0 ? (
              <div className="mt-4 flex flex-col items-center gap-3 rounded-[var(--radius-md)] border border-dashed border-line px-5 py-10 text-center">
                <ReceiptIcon size={28} weight="regular" className="text-ink-faint" />
                <p className="text-[14.5px] text-ink-soft">
                  No orders yet. Your next one will show up here.
                </p>
                <Link
                  href="/menu"
                  className="pressable mt-1 flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-semibold text-paper"
                >
                  Start an order
                </Link>
              </div>
            ) : pastOrders.length === 0 ? (
              <p className="mt-4 text-[14.5px] text-ink-soft">
                Your past orders will show here once they&apos;re picked up.
              </p>
            ) : (
              <>
                <ul className="mt-2 flex flex-col divide-y divide-line">
                  {pastOrders.slice(0, RECENT_ORDERS).map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}
                </ul>
                {/* The rest live on their own page, so this one stays short. */}
                {pastOrders.length > RECENT_ORDERS && (
                  <StackLink
                    href="/account/orders"
                    direction="push"
                    className="hover-ghost pressable mt-3 flex h-11 items-center justify-center gap-1.5 rounded-full border border-line text-[14.5px] font-semibold text-ink"
                  >
                    See all {pastOrders.length} orders
                    <ArrowRightIcon size={15} weight="bold" aria-hidden className="cta-arrow" />
                  </StackLink>
                )}
              </>
            )}
          </section>
        </div>

        {/* Profile spans the full width as a calm footer band. */}
        <section className="mt-5 rounded-[var(--radius-lg)] border border-line bg-paper-raised p-5 shadow-[var(--shadow-card)] lg:mt-6 lg:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-ink">Your details</h2>
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label="Name" value={`${customer.firstName} ${customer.lastName}`} />
            <Detail label="Mobile" value={customer.phone || "Not set"} />
            <Detail label="Age" value={customer.age ? String(customer.age) : "Not set"} />
            <Detail label="Favorite flavor" value={customer.favoriteFlavor || "Not set"} />
          </dl>
        </section>

        {/* Sign out at the foot, where people expect it, set apart by colour.
            Editing lives at the top, beside who you are. */}
        <section aria-label="Account settings" className="mt-5 divide-y divide-line overflow-hidden rounded-[var(--radius-lg)] border border-line bg-paper-raised shadow-[var(--shadow-card)] lg:mt-6">
          <SignOutRow />
        </section>
      </main>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-line bg-paper-raised p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:gap-3.5 lg:p-5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-coffee-tint text-coffee sm:size-11">
        {icon}
      </span>
      <div>
        <p className="text-[22px] font-bold leading-none text-ink lg:text-[26px]">{value}</p>
        <p className="mt-1.5 text-[12.5px] leading-tight text-ink-soft">{label}</p>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[12.5px] text-ink-faint">{label}</dt>
      <dd className="mt-1 truncate text-[15px] font-medium text-ink">{value}</dd>
    </div>
  );
}


