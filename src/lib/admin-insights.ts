import "server-only";

import { listOrders, type AdminOrder } from "./admin-orders";
import {
  DAY_MS,
  addOnReport,
  breakdown,
  categorySales,
  dayKey,
  itemSales,
  startOfManilaDay,
  summarize,
  type Summary,
} from "./analytics";
import { BRANCH_LIST, getBranch } from "./branches";
import { SEGMENTS, SEGMENT_LABEL, buildCustomers, crmSummary, listProfiles, type Customer } from "./crm";
import { listInquiries, type Inquiry } from "./inquiries";
import { getMenu } from "./menu-store";
import { peso, type MenuData } from "./menu";
import { listEvents, reconcileCash, type SalesEvent } from "./sales-events";
import { listTeam } from "./team";
import type { Teammate } from "./team-rules";
import { CHANNEL_LABEL, PAYMENT_LABEL, STATUS_LABEL, type OrderChannel, type PaymentMethod } from "./types";

/**
 * The back office, written out as plain text for the admin assistant.
 *
 * SERVER ONLY, ADMIN GATE ONLY. This reads every branch's orders, customers,
 * leads and staff on the service role. The only caller is the admin chat route,
 * after it has checked the person is an owner or manager; the customer chatbot
 * must never import it.
 *
 * What it leaves out on purpose: emails, phone numbers, ids and passwords. The
 * assistant answers questions about the business; contact details stay on the
 * Customers and Inquiries pages, behind the same login, where they belong.
 *
 * Free text in here was typed by the public (customer names, inquiry messages,
 * order notes), so it is flattened and stripped of angle brackets: it can't
 * close the data block it sits in or pass itself off as instructions.
 */

const TOP_CUSTOMERS = 30;
const RECENT_ORDERS = 20;
const OPEN_INQUIRIES = 15;
const DAILY_DAYS = 60;
const MESSAGE_CHARS = 240;

/** Free text from the public, made safe to sit inside the prompt. */
function clean(text: string | null | undefined, max = 80): string {
  if (!text) return "";
  return text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

const pct = (share: number) => `${Math.round(share * 100)}%`;

const manilaStamp = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  dateStyle: "medium",
  timeStyle: "short",
});
const manilaHour = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", hourCycle: "h23" });
const manilaWeekday = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", weekday: "short" });

const stamp = (at: number) => manilaStamp.format(at);
const day = (at: number | null) => (at === null ? "never" : dayKey(at));

function summaryLine(label: string, s: Summary): string {
  return `${label}: ${peso(s.revenue)} from ${s.orders} paid orders, ${s.items} items, average order ${peso(s.aov)}${s.comped ? `, ${peso(s.comped)} comped by rewards` : ""}`;
}

const between = (orders: AdminOrder[], from: number, to: number) =>
  orders.filter((o) => o.createdAt >= from && o.createdAt < to);

function headlines(paid: AdminOrder[], all: AdminOrder[], now: number): string[] {
  const today = startOfManilaDay(now);
  const tomorrow = today + DAY_MS;
  const window = (days: number, back = 0) =>
    summarize(between(paid, tomorrow - (days + back) * DAY_MS, tomorrow - back * DAY_MS));

  const inProgress = all.filter((o) => o.status !== "completed");
  const unpaid = all.filter((o) => !o.paid);
  return [
    summaryLine("Today", window(1)),
    summaryLine("Yesterday", window(1, 1)),
    summaryLine("Last 7 days (incl. today)", window(7)),
    summaryLine("The 7 days before that", window(7, 7)),
    summaryLine("Last 30 days (incl. today)", window(30)),
    summaryLine("The 30 days before that", window(30, 30)),
    summaryLine("All time", summarize(paid)),
    `Orders not yet picked up right now: ${inProgress.length}`,
    `Unpaid orders (any status): ${unpaid.length}, worth ${peso(unpaid.reduce((sum, o) => sum + o.subtotal, 0))}`,
  ];
}

function bySource(paid: AdminOrder[], events: SalesEvent[]): string[] {
  const eventName = new Map(events.map((e) => [e.id, e.name]));
  return breakdown(
    paid,
    (o) => (o.eventId ? `event:${o.eventId}` : o.branchId),
    (key) =>
      key.startsWith("event:")
        ? `Bazaar: ${clean(eventName.get(key.slice(6)) ?? "removed event")}`
        : `${getBranch(key as AdminOrder["branchId"]).name} store`,
  ).map((s) => `- ${s.label}: ${peso(s.revenue)}, ${s.orders} orders (${pct(s.share)})`);
}

function dailySeries(paid: AdminOrder[], now: number): string[] {
  const from = startOfManilaDay(now) - (DAILY_DAYS - 1) * DAY_MS;
  const days = new Map<string, { revenue: number; orders: number }>();
  for (const o of paid) {
    if (o.createdAt < from) continue;
    const key = dayKey(o.createdAt);
    const row = days.get(key) ?? { revenue: 0, orders: 0 };
    row.revenue += o.subtotal;
    row.orders += 1;
    days.set(key, row);
  }
  return [...days.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([key, row]) => `- ${key}: ${peso(row.revenue)}, ${row.orders} orders`);
}

function monthlySeries(paid: AdminOrder[]): string[] {
  const months = new Map<string, { revenue: number; orders: number }>();
  for (const o of paid) {
    const key = dayKey(o.createdAt).slice(0, 7);
    const row = months.get(key) ?? { revenue: 0, orders: 0 };
    row.revenue += o.subtotal;
    row.orders += 1;
    months.set(key, row);
  }
  return [...months.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([key, row]) => `- ${key}: ${peso(row.revenue)}, ${row.orders} orders`);
}

function products(paid: AdminOrder[], recent: AdminOrder[], menu: MenuData): string[] {
  const allTime = itemSales(paid).map((i) => `- ${clean(i.name)}: ${i.qty} sold, ${peso(i.revenue)}`);
  const last30 = itemSales(recent)
    .slice(0, 10)
    .map((i) => `- ${clean(i.name)}: ${i.qty} sold, ${peso(i.revenue)}`);
  const categories = categorySales(paid, menu).map(
    (c) => `- ${c.name}: ${c.qty} sold, ${peso(c.revenue)} (${pct(c.share)})`,
  );
  const addOns = addOnReport(paid);
  return [
    "Every item sold, all time, by units:",
    ...allTime,
    "",
    "Top items, last 30 days:",
    ...(last30.length ? last30 : ["- none"]),
    "",
    "By category, all time:",
    ...categories,
    "",
    `Add-ons: ${pct(addOns.attachRate)} of units carried a paid add-on, earning ${peso(addOns.revenue)}. Top: ${
      addOns.top
        .slice(0, 6)
        .map((a) => `${clean(a.name)} (${a.qty}, ${peso(a.revenue)})`)
        .join("; ") || "none"
    }`,
  ];
}

function howPeopleBuy(paid: AdminOrder[], recent: AdminOrder[]): string[] {
  const payment = (list: AdminOrder[]) =>
    breakdown(list, (o) => o.paymentMethod, (k) => PAYMENT_LABEL[k as PaymentMethod])
      .map((s) => `${s.label} ${s.orders} (${pct(s.share)} of revenue)`)
      .join(", ");
  const channel = (list: AdminOrder[]) =>
    breakdown(list, (o) => o.channel, (k) => CHANNEL_LABEL[k as OrderChannel])
      .map((s) => `${s.label} ${s.orders} (${pct(s.share)} of revenue)`)
      .join(", ");

  const hours = new Map<number, number>();
  const weekdays = new Map<string, number>();
  for (const o of paid) {
    const hour = Number(manilaHour.format(o.createdAt));
    hours.set(hour, (hours.get(hour) ?? 0) + 1);
    const weekday = manilaWeekday.format(o.createdAt);
    weekdays.set(weekday, (weekdays.get(weekday) ?? 0) + 1);
  }
  const busiestHours = [...hours.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([h, n]) => `${String(h).padStart(2, "0")}:00 (${n})`)
    .join(", ");
  const byWeekday = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    .map((d) => `${d} ${weekdays.get(d) ?? 0}`)
    .join(", ");

  return [
    `Payment, all time: ${payment(paid) || "none"}`,
    `Payment, last 30 days: ${payment(recent) || "none"}`,
    `How they ordered, all time: ${channel(paid) || "none"}`,
    `How they ordered, last 30 days: ${channel(recent) || "none"}`,
    `Busiest hours, all time (Manila, paid orders): ${busiestHours || "none"}`,
    `Paid orders by weekday, all time: ${byWeekday}`,
  ];
}

function customers(list: Customer[], paid: AdminOrder[]): string[] {
  const s = crmSummary(list, paid);
  const segments = SEGMENTS.map(
    (seg) => `${SEGMENT_LABEL[seg]} ${list.filter((c) => c.segment === seg).length}`,
  ).join(", ");
  const describe = (c: Customer) =>
    [
      `- ${clean(`${c.firstName} ${c.lastName}`)}`,
      `${SEGMENT_LABEL[c.segment]}`,
      `${c.orders} orders`,
      `spent ${peso(c.spend)}`,
      `last order ${day(c.lastOrderAt)}`,
      `joined ${day(c.joinedAt)}`,
      c.favoriteItem ? `usually gets ${clean(c.favoriteItem)}` : null,
      c.homeBranch ? `mostly at ${getBranch(c.homeBranch).name}` : null,
      c.favoriteFlavor ? `says they like ${clean(c.favoriteFlavor, 40)}` : null,
    ]
      .filter(Boolean)
      .join(", ");
  const top = list.slice(0, TOP_CUSTOMERS).map(describe);
  // Everyone worth a message, whatever they spent, so a question about who to
  // win back is answered in full rather than from the top spenders only.
  const winBack = list
    .filter((c) => c.segment === "at-risk" || c.segment === "lapsed")
    .slice(0, TOP_CUSTOMERS)
    .map(describe);
  return [
    `Registered customers: ${s.customers}, of whom ${s.buyers} have ordered. Came back for a second order: ${pct(s.repeatRate)} of buyers.`,
    `Average lifetime spend per buyer: ${peso(s.lifetimeValue)}. Members brought in ${pct(s.memberRevenueShare)} of revenue.`,
    `Average paid order: signed-in customers ${peso(s.memberAov)}, guests and walk-ins ${peso(s.guestAov)}.`,
    `Segments: ${segments}. (Loyal: 5+ orders and bought in the last 30 days. Repeat: 2 to 4. New: 1. At risk: no order in 31 to 60 days. Lapsed: over 60.)`,
    "Guests and walk-ins leave only a first name, so they are counted in totals but never listed as people.",
    "",
    `Customers by lifetime spend (top ${TOP_CUSTOMERS}):`,
    ...(top.length ? top : ["- none yet"]),
    "",
    "Every at-risk or lapsed customer:",
    ...(winBack.length ? winBack : ["- none"]),
  ];
}

function inquiries(list: Inquiry[]): string[] {
  const counts = (["franchise", "event"] as const)
    .map(
      (kind) =>
        `${kind}: ${(["new", "contacted", "closed"] as const)
          .map((status) => `${list.filter((i) => i.kind === kind && i.status === status).length} ${status}`)
          .join(", ")}`,
    )
    .join(". ");
  const open = list
    .filter((i) => i.status !== "closed")
    .slice(0, OPEN_INQUIRIES)
    .map((i) =>
      [
        `- ${i.kind} lead from ${clean(i.name)} (${i.status}), sent ${day(i.createdAt)}`,
        i.preferredArea ? `area ${clean(i.preferredArea)}` : null,
        i.timeline ? `timeline ${clean(i.timeline)}` : null,
        i.eventType ? `event ${clean(i.eventType)}` : null,
        i.eventDate ? `on ${clean(i.eventDate, 20)}` : null,
        i.venue ? `at ${clean(i.venue)}` : null,
        i.guestCount ? `${i.guestCount} guests` : null,
        i.message ? `message: "${clean(i.message, MESSAGE_CHARS)}"` : null,
      ]
        .filter(Boolean)
        .join(", "),
    );
  return [`Leads by kind and status: ${counts}.`, "Open leads, newest first:", ...(open.length ? open : ["- none"])];
}

function team(list: Teammate[]): string[] {
  return list.map(
    (t) =>
      `- ${clean(t.name)}: ${t.role}, ${t.branchId ? getBranch(t.branchId).name : "all branches"}${t.active ? "" : ", deactivated"}`,
  );
}

function menuLines(menu: MenuData): string[] {
  const categoryName = new Map(menu.categories.map((c) => [c.id, c.name]));
  return menu.items.map((item) => {
    const state = !item.available
      ? "turned off everywhere"
      : item.unavailableAt.length
        ? `sold out at ${item.unavailableAt.map((b) => getBranch(b).name).join(" and ")}`
        : "on sale";
    return `- ${clean(item.name)} (${categoryName.get(item.categoryId) ?? "Other"}): ${peso(item.price)}, ${state}${item.signature ? ", signature" : ""}`;
  });
}

function events(list: SalesEvent[], paid: AdminOrder[]): string[] {
  return list.map((e) => {
    const sales = paid.filter((o) => o.eventId === e.id);
    const revenue = sales.reduce((sum, o) => sum + o.subtotal, 0);
    const cash = sales.filter((o) => o.paymentMethod === "cash").reduce((sum, o) => sum + o.subtotal, 0);
    const till = reconcileCash(e, cash);
    const dates = e.startsOn || e.endsOn ? `${e.startsOn ?? "?"} to ${e.endsOn ?? e.startsOn}` : "no dates";
    const tillNote =
      till.variance === null
        ? `till not counted yet (expected ${peso(till.expected)})`
        : `till counted ${peso(till.counted ?? 0)} vs expected ${peso(till.expected)}, ${till.variance >= 0 ? "over" : "short"} by ${peso(Math.abs(till.variance))}`;
    return `- ${clean(e.name)} (${e.status}), ${dates}, run by ${getBranch(e.branchId).name}${e.venue ? `, at ${clean(e.venue)}` : ""}: ${peso(revenue)} from ${sales.length} paid orders; ${tillNote}`;
  });
}

function recentOrders(all: AdminOrder[]): string[] {
  return all.slice(0, RECENT_ORDERS).map((o) => {
    const items = o.items.map((l) => `${l.qty}x ${clean(l.name, 40)}`).join(", ");
    return `- ${o.code}, ${getBranch(o.branchId).name}${o.eventId ? " (bazaar)" : ""}, ${stamp(o.createdAt)}: ${peso(o.subtotal)}, ${STATUS_LABEL[o.status]}, ${o.paid ? "paid" : "UNPAID"} by ${PAYMENT_LABEL[o.paymentMethod]}, ${CHANNEL_LABEL[o.channel]}, for ${clean(o.customerName, 30) || "a guest"}: ${items}`;
  });
}

function section(title: string, lines: string[]): string {
  return `## ${title}\n${lines.join("\n")}`;
}

/** Everything the back office shows, as one block of text. */
export async function businessSnapshot(now = Date.now()): Promise<string> {
  const [orders, menu, profiles, leads, roster, salesEvents] = await Promise.all([
    listOrders(),
    getMenu(),
    listProfiles(),
    listInquiries(),
    listTeam(),
    listEvents(),
  ]);

  const paid = orders.filter((o) => o.paid);
  const recent = between(paid, startOfManilaDay(now) - 29 * DAY_MS, now + DAY_MS);

  return [
    `Data as of ${stamp(now)} (Manila time). Money is Philippine pesos. Sales figures count paid orders only unless a line says otherwise.`,
    `Branches: ${BRANCH_LIST.map((b) => `${b.name} (${b.city})`).join(", ")}.`,
    section("Headline sales", headlines(paid, orders, now)),
    section("Where sales came from, all time", bySource(paid, salesEvents)),
    section(
      `Daily paid sales, last ${DAILY_DAYS} days (days not listed had no paid sales)`,
      dailySeries(paid, now),
    ),
    section("Monthly paid sales", monthlySeries(paid)),
    section("What sells", products(paid, recent, menu)),
    section("How people buy", howPeopleBuy(paid, recent)),
    section("Customers", customers(buildCustomers(profiles, paid, now), paid)),
    section("Franchise and event inquiries", inquiries(leads)),
    section("Bazaars and events", salesEvents.length ? events(salesEvents, paid) : ["- none"]),
    section("Menu right now", menuLines(menu)),
    section("Team", team(roster)),
    section(`Latest ${RECENT_ORDERS} orders, any status`, recentOrders(orders)),
  ].join("\n\n");
}
