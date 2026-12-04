import Link from "next/link";
import {
  ArrowRightIcon,
} from "@phosphor-icons/react/dist/ssr";
import { listOrders } from "@/lib/admin-orders";
import { peso } from "@/lib/menu";
import { BRANCH_LIST, getBranch } from "@/lib/branches";
import { STATUS_LABEL, type Order } from "@/lib/types";
import { hrefWith, orderHref, stamp } from "@/components/admin/format";
import {
  RowArrow,
  RowHeader,
  RowLink,
  StatSummary,
  TableShell,
  Th,
  rowLinkClass,
  tableHeadClass,
} from "@/components/admin/report-ui";

export const dynamic = "force-dynamic";

const PATH = "/admin";
const DAY = 86_400_000;
const manilaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" });

const revenueOf = (orders: Order[]) => orders.reduce((sum, o) => sum + o.subtotal, 0);

export default async function AdminOverviewPage() {
  const orders = await listOrders();
  const paid = orders.filter((o) => o.paid);

  const now = Date.now();
  const today = manilaDay.format(now);
  const paidToday = paid.filter((o) => manilaDay.format(o.createdAt) === today);
  const paid7 = paid.filter((o) => o.createdAt >= now - 7 * DAY);
  const activeCount = orders.filter((o) => o.status !== "completed").length;

  // Top sellers by quantity, from every paid order's lines.
  const items = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const order of paid) {
    for (const line of order.items) {
      const row = items.get(line.itemId) ?? { name: line.name, qty: 0, revenue: 0 };
      row.qty += line.qty;
      row.revenue += line.lineTotal;
      items.set(line.itemId, row);
    }
  }
  const topItems = [...items.values()].sort((a, b) => b.qty - a.qty).slice(0, 6);

  // Revenue and order count per store, all-time. A booth sale belongs to its
  // bazaar, not to the store that staffed it, so those get a row of their own.
  const boothSales = paid.filter((o) => o.eventId);
  const bySource = [
    ...BRANCH_LIST.map((branch) => {
      const list = paid.filter((o) => o.branchId === branch.id && !o.eventId);
      return {
        key: branch.id,
        name: branch.name,
        revenue: revenueOf(list),
        count: list.length,
        href: hrefWith("/admin/sales", {}, { range: "all", source: "stores", branch: branch.id }),
      };
    }),
    ...(boothSales.length > 0
      ? [
          {
            key: "events",
            name: "Bazaars and events",
            revenue: revenueOf(boothSales),
            count: boothSales.length,
            href: hrefWith("/admin/sales", {}, { range: "all", source: "events" }),
          },
        ]
      : []),
  ];
  const sourceTotal = bySource.reduce((sum, source) => sum + source.revenue, 0);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Overview</h1>
        <p className="mt-1 text-[14.5px] text-ink-soft">
          Sales across every branch and bazaar. Paid orders only.{" "}
          <Link href="/admin/sales" className="tap-dim font-semibold text-coffee">
            Open the full sales report
          </Link>
          .
        </p>
      </div>

      {/* Sales today is what Overview is opened for, so it leads; the rest
          step down beside it. */}
      <StatSummary
        lead={{
          label: "Sales today",
          value: peso(revenueOf(paidToday)),
          sub: `${paidToday.length} ${paidToday.length === 1 ? "order" : "orders"} so far`,
        }}
        rest={[
          { label: "Last 7 days", value: peso(revenueOf(paid7)), sub: `${paid7.length} ${paid7.length === 1 ? "order" : "orders"}` },
          { label: "All-time", value: peso(revenueOf(paid)), sub: `${paid.length} paid` },
          { label: "In progress", value: String(activeCount), sub: "not picked up" },
        ]}
      />

      {/* Recent orders get the wide column; where sales came from and what
          sold sit beside them, so on a laptop no row stretches the full width
          and the totals stay next to their orders. */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-ink">
              Recent orders
            </h2>
            <Link href="/admin/orders" className="tap-dim text-[14px] font-semibold text-coffee">
              All transactions
            </Link>
          </div>
          <div className="mt-3">
            <TableShell minWidth="420px" label="Recent orders">
              <thead className={tableHeadClass}>
                <tr>
                  <Th>Order</Th>
                  <Th>When</Th>
                  <Th className="text-right">Total</Th>
                  <Th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.slice(0, 12).map((o) => {
                  // Picked up and paid is the usual ending, so only the
                  // exceptions get words, in the colour that asks for a look.
                  const flags = [
                    o.status !== "completed" ? STATUS_LABEL[o.status] : null,
                    o.paid ? null : "Unpaid",
                  ].filter(Boolean);
                  return (
                    <tr key={o.id} className={rowLinkClass}>
                      <RowHeader>
                        <RowLink href={orderHref(o.id, PATH)} label={`Open order ${o.code}`}>
                          {o.code}
                        </RowLink>
                        <span className="block text-[12.5px] text-ink-faint">
                          {getBranch(o.branchId).name}
                        </span>
                      </RowHeader>
                      <td className="px-4 py-3 text-ink-soft">{stamp(o.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-semibold tabular-nums text-ink">{peso(o.subtotal)}</span>
                        {flags.length > 0 && (
                          <span className="block text-[12.5px] font-medium text-warn">
                            {flags.join(" · ")}
                          </span>
                        )}
                      </td>
                      <RowArrow />
                    </tr>
                  );
                })}
              </tbody>
            </TableShell>
          </div>
          {orders.length === 0 && (
            <p className="mt-4 text-center text-[14px] text-ink-soft">
              No orders yet.{" "}
              <Link href="/admin/orders/new" className="tap-dim font-semibold text-coffee">
                Log the first one
              </Link>
              .
            </p>
          )}
        </section>

        <div className="flex flex-col gap-6">
          <section>
            <h2 className="text-[15px] font-semibold text-ink">Where sales came from</h2>
            <ul className="mt-2 divide-y divide-line border-t border-line">
              {bySource.map(({ key, name, revenue, count, href }) => (
                <li key={key}>
                  <Link href={href} className="tap-dim group flex items-center gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-baseline justify-between gap-3">
                        <span className="text-[15px] font-semibold text-ink">{name}</span>
                        <span className="text-[15px] font-semibold tabular-nums text-ink">{peso(revenue)}</span>
                      </p>
                      <p className="text-[12.5px] text-ink-soft">
                        {count} {count === 1 ? "order" : "orders"}
                      </p>
                      <span aria-hidden className="mt-2 block h-[3px] overflow-hidden rounded-full bg-paper-sunk">
                        <span className="block h-full rounded-full bg-coffee" style={{ width: `${sourceTotal ? (revenue / sourceTotal) * 100 : 0}%` }} />
                      </span>
                    </div>
                    <ArrowRightIcon size={15} weight="bold" aria-hidden className="shrink-0 text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-coffee" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-[15px] font-semibold text-ink">Top sellers</h2>
            {topItems.length === 0 ? (
              <p className="mt-3 text-[14px] text-ink-soft">No sales yet.</p>
            ) : (
              <ol className="mt-2 divide-y divide-line border-t border-line">
                {topItems.map((item, i) => (
                  <li key={item.name} className="flex items-center gap-3 py-2.5">
                    <span className="w-5 shrink-0 text-[13px] font-semibold tabular-nums text-ink-faint">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-[14.5px] font-medium text-ink">{item.name}</span>
                    <span className="shrink-0 text-[13px] tabular-nums text-ink-soft">
                      {item.qty} sold · {peso(item.revenue)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
