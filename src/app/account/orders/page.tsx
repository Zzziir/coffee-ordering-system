import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { StackLink } from "@/components/stack-navigation";
import { getCustomer } from "@/lib/customer";
import { listCustomerOrders } from "@/lib/store";
import { peso } from "@/lib/menu";
import { OrderRow } from "../order-row";

export const dynamic = "force-dynamic";

const monthFmt = new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", month: "long", year: "numeric" });

/**
 * Every order on the account, so the account page itself can show just the
 * latest few. Orders still on their way lead; the rest are grouped by month.
 */
export default async function AccountOrdersPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in?next=/account/orders");

  const orders = await listCustomerOrders(customer.id);
  const active = orders.filter((o) => o.status !== "completed");
  const past = orders.filter((o) => o.status === "completed");
  const spent = orders.filter((o) => o.paid).reduce((sum, o) => sum + o.subtotal, 0);

  const months: { label: string; orders: typeof past }[] = [];
  for (const order of past) {
    const label = monthFmt.format(order.createdAt);
    const last = months.at(-1);
    if (last?.label === label) last.orders.push(order);
    else months.push({ label, orders: [order] });
  }

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <SiteHeader back="/account" showBag={false} title="Your orders" wide />

      <main data-stack-page className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 pt-8 lg:px-8 lg:pt-10">
        <h1 className="text-[26px] font-bold tracking-tight text-ink lg:text-[32px]">Your orders</h1>
        <p className="mt-1.5 text-[15px] text-ink-soft">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
          {spent > 0 && <> · {peso(spent)} spent</>}
        </p>

        {orders.length === 0 ? (
          <div className="mt-8 max-w-3xl rounded-[var(--radius-lg)] border border-dashed border-line bg-paper-raised px-6 py-12 text-center">
            <p className="text-[15px] text-ink-soft">No orders yet. Your next one will show up here.</p>
            <StackLink href="/menu" direction="push" className="pressable mt-4 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-semibold text-paper">
              Start an order
            </StackLink>
          </div>
        ) : (
          <div className="mt-8 flex max-w-3xl flex-col gap-10">
            {active.length > 0 && (
              <section>
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-coffee">On the way</h2>
                <ul className="mt-2 flex flex-col divide-y divide-line">
                  {active.map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}
                </ul>
              </section>
            )}
            {months.map((month) => (
              <section key={month.label}>
                <h2 className="flex items-baseline justify-between border-b border-line pb-2 text-[15px] font-semibold text-ink">
                  {month.label}
                  <span className="text-[13px] font-normal text-ink-faint">
                    {month.orders.length} {month.orders.length === 1 ? "order" : "orders"}
                  </span>
                </h2>
                <ul className="mt-1 flex flex-col divide-y divide-line">
                  {month.orders.map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
