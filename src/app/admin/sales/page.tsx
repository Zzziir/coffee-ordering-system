import Link from "next/link";
import {
  ArrowRightIcon,
} from "@phosphor-icons/react/dist/ssr";
import { listOrders, type AdminOrder } from "@/lib/admin-orders";
import {
  RANGE_KEYS,
  RANGE_LABEL,
  WEEKDAYS,
  addOnReport,
  breakdown,
  categorySales,
  change,
  isRangeKey,
  itemSales,
  resolveRange,
  rushGrid,
  summarize,
  trend,
  within,
  type RangeKey,
} from "@/lib/analytics";
import { BRANCH_LIST, getBranch, isBranchId } from "@/lib/branches";
import { getMenu } from "@/lib/menu-store";
import { peso } from "@/lib/menu";
import { CHANNEL_LABEL, PAYMENT_LABEL, type BranchId, type OrderChannel, type PaymentMethod } from "@/lib/types";
import { ColumnChart, RankBars, RushHeatmap, type RankRow } from "@/components/admin/charts";
import { hrefWith, percent, plural, shortDay } from "@/components/admin/format";
import { FilterSelect, type SelectOption } from "@/components/admin/filter-select";
import { EmptyState, FilterPills, Panel, StatSummary, StickyHeader } from "@/components/admin/report-ui";

export const dynamic = "force-dynamic";

const PATH = "/admin/sales";
const DEFAULT_RANGE: RangeKey = "30d";

/** Where a sale was made: one of the stores, or a bazaar booth. */
const SOURCES = ["all", "stores", "events"] as const;
type Source = (typeof SOURCES)[number];

/**
 * Where-it-was-sold and which-branch as one choice, grouped, instead of two
 * rows of pills: five options a glance can take in. A link from elsewhere may
 * still carry a pairing this list doesn't offer (a branch's stores and its
 * booths together); it gets an extra option so the select can show it.
 */
function whereOptions(source: Source, branchId: BranchId | null): SelectOption[] {
  const options: SelectOption[] = [
    { value: "", label: "Everywhere", patch: { source: undefined, branch: undefined } },
    { value: "stores", label: "All stores", group: "Stores", patch: { source: "stores", branch: undefined } },
    ...BRANCH_LIST.map((b) => ({
      value: `stores:${b.id}`,
      label: b.name,
      group: "Stores",
      patch: { source: "stores", branch: b.id },
    })),
    { value: "events", label: "All bazaars", group: "Bazaars", patch: { source: "events", branch: undefined } },
  ];
  const current = whereValue(source, branchId);
  if (branchId && !options.some((o) => o.value === current)) {
    const name = getBranch(branchId).name;
    options.push({
      value: current,
      label: source === "events" ? `${name} bazaars` : `${name}, stores and bazaars`,
      patch: {},
    });
  }
  return options;
}

const whereValue = (source: Source, branchId: BranchId | null) =>
  branchId ? `${source}:${branchId}` : source === "all" ? "" : source;
const EVENTS_KEY = "events";

const TOP_ROWS = 8;

const sliceRows = (slices: { key: string; label: string; revenue: number; orders: number; share: number }[]): RankRow[] =>
  slices.map((s) => ({
    key: s.key,
    label: s.label,
    value: s.revenue,
    display: peso(s.revenue),
    note: `${percent(s.share)} · ${plural(s.orders, "order")}`,
  }));

export default async function AdminSalesPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; source?: string; branch?: string }>;
}) {
  const params = await searchParams;
  const rangeKey = isRangeKey(params.range) ? params.range : DEFAULT_RANGE;
  const source: Source = SOURCES.includes(params.source as Source) ? (params.source as Source) : "all";
  const branchId = isBranchId(params.branch) ? params.branch : null;

  const now = Date.now();
  const range = resolveRange(rangeKey, now);

  // One read covers this period and the one before it, for the comparisons.
  const [orders, menu] = await Promise.all([
    listOrders({ from: range.previous?.from }),
    getMenu(),
  ]);

  const matches = (o: AdminOrder) =>
    o.paid &&
    (source === "all" || (source === "events") === Boolean(o.eventId)) &&
    (!branchId || o.branchId === branchId);

  const scoped = orders.filter(matches);
  const current = scoped.filter((o) => within(o, range.current));
  const previous = range.previous ? scoped.filter((o) => within(o, range.previous)) : null;

  const totals = summarize(current);
  const before = previous ? summarize(previous) : null;
  const series = trend(current, range.current, now);
  const addOns = addOnReport(current);

  // A booth sale belongs to the bazaar, not to the store that staffed it.
  const bySource = breakdown(
    current,
    (o) => (o.eventId ? EVENTS_KEY : o.branchId),
    (key) => (isBranchId(key) ? getBranch(key).name : "Bazaars and events"),
  );
  const byPayment = breakdown(
    current,
    (o) => o.paymentMethod,
    (key) => PAYMENT_LABEL[key as PaymentMethod],
  );
  const byChannel = breakdown(
    current,
    (o) => (o.eventId ? EVENTS_KEY : o.channel),
    (key) => (key === EVENTS_KEY ? "At a bazaar" : CHANNEL_LABEL[key as OrderChannel]),
  );
  const items = itemSales(current);
  const categories = categorySales(current, menu);

  const query = { range: params.range, source: params.source, branch: params.branch };
  const versus = `vs previous ${RANGE_LABEL[rangeKey]}`;

  return (
    <div className="flex flex-col gap-6">
      <StickyHeader
        title="Sales"
        sub="Paid orders across the stores and every bazaar. Times are Manila time."
        actions={
          <Link
            href={hrefWith("/admin/orders", { range: params.range }, {})}
            className="pressable tap-44 inline-flex h-10 items-center gap-1.5 rounded-full border border-line-strong px-4 text-[14px] font-medium text-ink"
          >
            Transactions
            <ArrowRightIcon size={15} weight="bold" />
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
            <FilterSelect
              label="Where"
              name="where"
              value={whereValue(source, branchId)}
              path={PATH}
              query={query}
              options={whereOptions(source, branchId)}
            />
          </>
        }
      />

      {/* Revenue is what this page is opened for, so it leads. */}
      <StatSummary
        lead={{
          label: rangeKey === "all" ? "Revenue, all time" : `Revenue, last ${RANGE_LABEL[rangeKey]}`,
          value: peso(totals.revenue),
          delta: change(totals.revenue, before?.revenue),
          versus,
          sub: plural(totals.orders, "paid order"),
        }}
        rest={[
          { label: "Orders", value: totals.orders.toLocaleString("en-PH"), delta: change(totals.orders, before?.orders), versus: "", sub: RANGE_LABEL[rangeKey] },
          { label: "Average order", value: peso(totals.aov), delta: change(totals.aov, before?.aov), versus: "", sub: "per paid order" },
          { label: "Items per order", value: totals.itemsPerOrder.toFixed(1), sub: `${plural(totals.items, "item")} sold` },
        ]}
      />

      {current.length === 0 ? (
        <EmptyState title="No paid orders in this view.">
          Try a longer period or a different filter.{" "}
          <Link href={hrefWith(PATH, query, { range: "all" })} className="tap-dim font-semibold text-coffee">
            Show all time
          </Link>
          .
        </EmptyState>
      ) : (
        <>
          <Panel plain className="border-t-0 pt-0" title={revenueStory(change(totals.revenue, before?.revenue), RANGE_LABEL[rangeKey])} hint={peakHint(series)}>
            <ColumnChart
              label="Revenue over time"
              peakLabel={series.bucket === "week" ? "Busiest week" : "Busiest day"}
              format={peso}
              points={series.points.map((point) => ({
                label: shortDay(point.day),
                value: point.revenue,
                title: series.bucket === "week" ? `Week of ${shortDay(point.day)}` : shortDay(point.day),
                detail: [peso(point.revenue), plural(point.orders, "order")],
              }))}
            />
          </Panel>

          <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
            <Panel plain title="Where sales came from" hint="Bazaar sales are counted apart from the stores">
              <RankBars rows={sliceRows(bySource)} empty="No sales yet." />
            </Panel>
            <Panel plain title="How customers paid">
              <RankBars rows={sliceRows(byPayment)} empty="No sales yet." />
            </Panel>
            <Panel plain title="Top sellers" hint="By units sold">
              <RankBars
                rows={items.slice(0, TOP_ROWS).map((item) => ({
                  key: item.itemId,
                  label: item.name,
                  value: item.qty,
                  display: `${item.qty} sold`,
                  note: peso(item.revenue),
                }))}
                empty="No sales yet."
              />
            </Panel>
            <Panel plain title="Menu categories" hint="Share of item revenue">
              <RankBars
                rows={categories.slice(0, TOP_ROWS).map((c) => ({
                  key: c.id,
                  label: c.name,
                  value: c.revenue,
                  display: peso(c.revenue),
                  note: `${percent(c.share)} · ${c.qty} sold`,
                }))}
                empty="No sales yet."
              />
            </Panel>
          </div>

          <Panel plain title="When the rush hits" hint="Orders by weekday and hour">
            <RushHeatmap grid={rushGrid(current)} rowLabels={WEEKDAYS} />
          </Panel>

          <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
            <Panel plain title="How orders were taken">
              <RankBars rows={sliceRows(byChannel)} empty="No sales yet." />
            </Panel>
            <Panel
              plain
              title="Add-ons and rewards"
              hint={`${percent(addOns.attachRate)} of items sold carried a paid add-on`}
            >
              <dl className="mb-5 grid grid-cols-2 gap-3">
                <div className="rounded-[var(--radius-sm)] bg-paper-sunk px-3.5 py-3">
                  <dt className="text-[12.5px] text-ink-soft">Earned from add-ons</dt>
                  <dd className="mt-0.5 text-[17px] font-bold text-ink">{peso(addOns.revenue)}</dd>
                </div>
                <div className="rounded-[var(--radius-sm)] bg-paper-sunk px-3.5 py-3">
                  <dt className="text-[12.5px] text-ink-soft">Given away as rewards</dt>
                  <dd className="mt-0.5 text-[17px] font-bold text-ink">{peso(totals.comped)}</dd>
                </div>
              </dl>
              <RankBars
                rows={addOns.top.slice(0, 5).map((a) => ({
                  key: a.name,
                  label: a.name,
                  value: a.revenue,
                  display: peso(a.revenue),
                  note: `${a.qty} added`,
                }))}
                empty="No paid add-ons in this view."
              />
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * The chart's title, saying what it shows rather than what it is: the change
 * against the period before, from the same figures as the numbers above.
 */
function revenueStory(delta: number | null, range: string): string {
  if (delta === null) return "Revenue over time";
  const pct = Math.round(Math.abs(delta) * 100);
  if (pct === 0) return `Revenue is level with the previous ${range}`;
  return `Revenue is ${delta > 0 ? "up" : "down"} ${pct}% on the previous ${range}`;
}

/** What each bar is, and the busiest one by name. */
function peakHint(series: { bucket: string; points: { day: string; revenue: number }[] }): string {
  const unit = series.bucket === "week" ? "week" : "day";
  const best = series.points.reduce<{ day: string; revenue: number } | null>(
    (top, point) => (!top || point.revenue > top.revenue ? point : top),
    null,
  );
  const each = `Each bar is one ${unit}`;
  return best && best.revenue > 0 ? `${each}. Busiest: ${shortDay(best.day)}, ${peso(best.revenue)}` : each;
}
