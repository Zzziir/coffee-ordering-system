import Link from "next/link";
import { XIcon } from "@phosphor-icons/react/dist/ssr";
import { listOrders } from "@/lib/admin-orders";
import { RANGE_KEYS, RANGE_LABEL, isRangeKey, resolveRange, summarize, type RangeKey } from "@/lib/analytics";
import { BRANCH_LIST, getBranch, isBranchId } from "@/lib/branches";
import { peso } from "@/lib/menu";
import { listEvents } from "@/lib/sales-events";
import { paginate } from "@/lib/paginate";
import { PAYMENT_LABEL, STATUS_LABEL, type BranchId, type PaymentMethod } from "@/lib/types";
import { MoreFilters } from "@/components/admin/more-filters";
import { hrefWith, orderHref, plural, stamp } from "@/components/admin/format";
import {
  EmptyState,
  FilterPills,
  Pagination,
  RowArrow,
  RowHeader,
  RowLink,
  SearchField,
  StickyHeader,
  TableShell,
  Th,
  rowLinkClass,
  tableHeadClass,
} from "@/components/admin/report-ui";

export const dynamic = "force-dynamic";

const PATH = "/admin/orders";
const DEFAULT_RANGE: RangeKey = "30d";
/** The `event` filter value for sales that belong to no event. */
const STORE_ONLY = "none";
// The totals in the header cover every match, not only the page on screen.
const PAGE_SIZE = 25;

const PAYMENT_METHODS = Object.keys(PAYMENT_LABEL) as PaymentMethod[];
const isPaymentMethod = (value: unknown): value is PaymentMethod =>
  PAYMENT_METHODS.includes(value as PaymentMethod);

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    range?: string;
    event?: string;
    branch?: string;
    pay?: string;
    q?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const rangeKey = isRangeKey(params.range) ? params.range : DEFAULT_RANGE;
  const range = resolveRange(rangeKey, Date.now());

  const events = await listEvents();
  const event = events.find((e) => e.id === params.event);
  const storeOnly = params.event === STORE_ONLY;

  const fetched = await listOrders({
    from: range.current?.from,
    to: range.current?.to,
    eventId: event?.id,
  });
  const branchId = isBranchId(params.branch) ? params.branch : null;
  const payment = isPaymentMethod(params.pay) ? params.pay : null;
  const search = (params.q ?? "").trim().toLowerCase();

  const orders = fetched.filter(
    (o) =>
      (!storeOnly || !o.eventId) &&
      (!branchId || o.branchId === branchId) &&
      (!payment || o.paymentMethod === payment) &&
      (!search || `${o.code} ${o.customerName}`.toLowerCase().includes(search)),
  );
  const totals = summarize(orders.filter((o) => o.paid));

  // Filters reset to the first page, so `page` is left out of this on purpose.
  const query = {
    range: params.range,
    event: event || storeOnly ? params.event : undefined,
    branch: branchId ?? undefined,
    pay: payment ?? undefined,
    q: search ? params.q : undefined,
  };
  const filtered = Boolean(query.event || query.branch || query.pay || query.q);
  const page = paginate(orders, params.page, PAGE_SIZE);
  // Where an opened order's back link returns: this exact view.
  const here = hrefWith(PATH, query, { page: page.page > 1 ? String(page.page) : undefined });

  // The less-used filters live behind one button; what's on shows as chips.
  const soldAtOptions = [
    { value: "", label: "Anywhere" },
    { value: STORE_ONLY, label: "Stores only" },
    ...events.map((e) => ({ value: e.id, label: e.name })),
  ];
  const branchOptions = [
    { value: "", label: "All" },
    ...BRANCH_LIST.map((b) => ({ value: b.id, label: b.name })),
  ];
  const payOptions = [
    { value: "", label: "Any" },
    ...PAYMENT_METHODS.map((m) => ({ value: m, label: PAYMENT_LABEL[m] })),
  ];
  const chips = [
    query.event && {
      key: "event",
      label: storeOnly ? "Stores only" : (event?.name ?? "Event"),
    },
    query.branch && { key: "branch", label: getBranch(query.branch as BranchId).name },
    query.pay && { key: "pay", label: `Paid by ${PAYMENT_LABEL[query.pay as PaymentMethod]}` },
  ].filter((chip): chip is { key: string; label: string } => Boolean(chip));
  const eventName = new Map(events.map((e) => [e.id, e.name]));

  return (
    <div className="flex flex-col gap-6">
      <StickyHeader
        title="Transactions"
        sub={
          <>
            {plural(orders.length, "order")}, {peso(totals.revenue)} paid.
            {" "}Open any row for the full receipt and timeline.
          </>
        }
        actions={
          <Link
            href={hrefWith("/admin/sales", { range: params.range }, {})}
            className="pressable tap-44 inline-flex h-10 items-center rounded-full border border-line-strong px-4 text-[14px] font-medium text-ink"
          >
            Sales report
          </Link>
        }
        toolbar={
          <>
            <FilterPills
              label="Period"
              options={RANGE_KEYS.map((key) => ({
                href: hrefWith(PATH, query, { range: key === DEFAULT_RANGE ? undefined : key }),
                label: RANGE_LABEL[key],
                active: key === rangeKey,
              }))}
            />
            <SearchField
              path={PATH}
              value={params.q ?? ""}
              label="Search orders by code or customer"
              placeholder="Code or name"
              keep={{ ...query, q: undefined }}
              clearHref={hrefWith(PATH, query, { q: undefined })}
            />
            <MoreFilters
              activeCount={chips.length}
              filters={[
                {
                  label: "Sold at",
                  name: "event",
                  value: query.event ?? "",
                  path: PATH,
                  query,
                  options: soldAtOptions,
                },
                {
                  label: "Branch",
                  name: "branch",
                  value: query.branch ?? "",
                  path: PATH,
                  query,
                  options: branchOptions,
                },
                {
                  label: "Paid by",
                  name: "pay",
                  value: query.pay ?? "",
                  path: PATH,
                  query,
                  options: payOptions,
                },
              ]}
            />
            {chips.map((chip) => (
              <Link
                key={chip.key}
                href={hrefWith(PATH, query, { [chip.key]: undefined })}
                scroll={false}
                aria-label={`Remove filter ${chip.label}`}
                className="pressable tap-44 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-coffee-tint px-3 text-[13px] font-medium text-coffee-deep"
              >
                {chip.label}
                <XIcon size={12} weight="bold" aria-hidden />
              </Link>
            ))}
            {filtered && (
              <Link
                href={hrefWith(PATH, { range: params.range }, {})}
                scroll={false}
                className="pressable tap-44 flex h-10 items-center px-2 text-[13.5px] font-semibold text-coffee"
              >
                Clear filters
              </Link>
            )}
          </>
        }
      />

      {orders.length === 0 ? (
        <EmptyState title="No orders in this view.">
          {filtered ? (
            <>
              Nothing matches those filters.{" "}
              <Link href={hrefWith(PATH, { range: params.range }, {})} className="tap-dim font-semibold text-coffee">
                Clear filters
              </Link>
            </>
          ) : (
            <>
              Try a longer period.{" "}
              <Link href={hrefWith(PATH, query, { range: "all" })} className="tap-dim font-semibold text-coffee">
                Show all time
              </Link>
            </>
          )}
          .
        </EmptyState>
      ) : (
        <div id="orders" className="flex scroll-mt-[calc(var(--admin-header-h)+4.5rem)] flex-col gap-6">
          <TableShell minWidth="560px" label="Transactions">
            <thead className={tableHeadClass}>
              <tr>
                <Th>Order</Th>
                <Th>When</Th>
                <Th>Customer</Th>
                <Th className="text-right">Total</Th>
                <Th />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {page.rows.map((o) => (
                <tr key={o.id} className={`${rowLinkClass} align-middle`}>
                  <RowHeader>
                    <RowLink href={orderHref(o.id, here)} label={`Open order ${o.code}`}>
                      {o.code}
                    </RowLink>
                    <span className="block text-[12.5px] text-ink-faint">
                      {getBranch(o.branchId).name}
                      {/* Store sales are the norm; only a bazaar sale is tagged. */}
                      {o.eventId && (
                        <span className="ml-1.5 inline-block rounded-full bg-coffee-tint px-2 py-px text-[11px] font-semibold text-coffee-deep">
                          {eventName.get(o.eventId) ?? "Bazaar"}
                        </span>
                      )}
                    </span>
                  </RowHeader>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{stamp(o.createdAt)}</td>
                  {/* Who, then what they had: two halves of one fact. */}
                  <td className="max-w-[16rem] px-4 py-3 text-ink-soft">
                    {o.customerId ? (
                      <Link
                        href={`/admin/customers/${o.customerId}`}
                        className="tap-dim row-above font-medium text-coffee hover:underline"
                      >
                        {o.customerName}
                      </Link>
                    ) : (
                      <span className="text-ink">{o.customerName}</span>
                    )}
                    <span className="block truncate text-[12.5px] text-ink-faint">
                      {o.items.map((l) => `${l.qty}× ${l.name}`).join(", ")}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <span className="font-semibold tabular-nums text-ink">{peso(o.subtotal)}</span>
                    <span className="block text-[12.5px] text-ink-faint">
                      {PAYMENT_LABEL[o.paymentMethod]}
                    </span>
                    {(!o.paid || o.status !== "completed") && (
                      <span className="block text-[12.5px] font-medium text-warn">
                        {[o.status !== "completed" && STATUS_LABEL[o.status], !o.paid && "Unpaid"]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </td>
                  <RowArrow />
                </tr>
              ))}
            </tbody>
          </TableShell>
          <Pagination
            page={page}
            noun="order"
            hrefFor={(n) => `${hrefWith(PATH, query, { page: n > 1 ? String(n) : undefined })}#orders`}
          />
        </div>
      )}
    </div>
  );
}
