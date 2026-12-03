"use client";

import { useEffect, useState, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  StorefrontIcon,
  ClockCountdownIcon,
  ArmchairIcon,
  ArrowRightIcon,
  CheckIcon,
  BellRingingIcon,
  MoneyIcon,
} from "@phosphor-icons/react";
import type { BranchId, Order, OrderStatus } from "@/lib/types";
import { useOrderStream } from "./use-order-stream";
import { describeLine } from "@/lib/cart";
import { peso } from "@/lib/menu";
import { clsx } from "@/lib/clsx";
import { ConfirmDialog } from "./confirm-dialog";
import { useToast } from "./toast";
import { haptic } from "@/lib/haptics";

export function StaffQueue({ branchId, initial }: { branchId: BranchId; initial: Order[] }) {
  const [orders, setOrders] = useState<Record<string, Order>>(
    () => Object.fromEntries(initial.map((o) => [o.id, o])),
  );
  const [now, setNow] = useState(() => Date.now());
  const toast = useToast();
  // A cash order about to be handed over, waiting on a yes.
  const [collecting, setCollecting] = useState<Order | null>(null);

  useOrderStream({ branch: branchId }, (o) => {
    setOrders((prev) => {
      const next = { ...prev };
      if (o.status === "completed") delete next[o.id];
      else next[o.id] = o;
      return next;
    });
  });

  // Tick the "x min ago" labels.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  // Put a picked-up ticket back on the board as ready for pickup.
  const undoPickup = useCallback(
    async (order: Order) => {
      const { id } = order;
      setOrders((prev) => ({ ...prev, [id]: { ...order, status: "ready" } }));
      const ok = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ready" }),
      }).then(
        (res) => res.ok,
        () => false,
      );
      if (!ok) {
        setOrders((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
        toast.error(`Couldn't bring back ${order.code}. It's still marked picked up.`);
      }
    },
    [toast],
  );

  const advance = useCallback(
    async (order: Order, status: OrderStatus) => {
      const { id } = order;
      // Optimistic: the SSE echo will reconcile.
      setOrders((prev) => {
        if (!prev[id]) return prev;
        if (status === "completed") {
          const next = { ...prev };
          delete next[id];
          return next;
        }
        return { ...prev, [id]: { ...prev[id], status } };
      });

      const ok = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }).then(
        (res) => res.ok,
        () => false,
      );

      if (!ok) {
        // Put the ticket back as it was, so nothing looks done that isn't.
        setOrders((prev) => ({ ...prev, [id]: order }));
        toast.error(`Couldn't update ${order.code}. Check the connection and try again.`);
        return;
      }
      haptic("confirm");
      // A finished ticket leaves the board, so say where it went, and let a
      // mis-tap be taken back. Only for orders that were already paid: handing
      // over a cash order records the cash, and its confirm step is the guard.
      if (status === "completed") {
        toast.success(
          `${order.code} picked up.`,
          order.paid ? { label: "Undo", onClick: () => undoPickup(order) } : undefined,
        );
      }
    },
    [toast, undoPickup],
  );


  // Handing over a cash order records it as paid, so check the cash is in hand.
  const request = useCallback(
    (order: Order, status: OrderStatus) => {
      if (status === "completed" && !order.paid) setCollecting(order);
      else advance(order, status);
    },
    [advance],
  );

  const list = Object.values(orders).sort((a, b) => a.createdAt - b.createdAt);
  const inProgress = list.filter((o) => o.status === "received" || o.status === "preparing");
  const ready = list.filter((o) => o.status === "ready");

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-4 md:px-6">
      {list.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-paper-sunk text-ink-faint">
            <BellRingingIcon size={30} weight="regular" />
          </span>
          <p className="mt-4 text-[16px] font-medium text-ink">All caught up</p>
          <p className="mt-1 text-[14px] text-ink-soft">
            New orders will appear here the moment they come in.
          </p>
        </div>
      )}

      {ready.length > 0 && (
        <section className="mb-8">
          <SectionHeader
            label="Ready for pickup"
            count={ready.length}
            tone="ready"
          />
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence initial={false}>
              {ready.map((o) => (
                <OrderCard key={o.id} order={o} now={now} onAdvance={request} />
              ))}
            </AnimatePresence>
          </div>
        </section>
      )}

      <section>
        <SectionHeader label="In progress" count={inProgress.length} tone="ink" />
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {inProgress.map((o) => (
              <OrderCard key={o.id} order={o} now={now} onAdvance={request} />
            ))}
          </AnimatePresence>
        </div>
      </section>

      <ConfirmDialog
        open={collecting !== null}
        title={collecting ? `Collect ${peso(collecting.subtotal)} for ${collecting.code}?` : ""}
        confirmLabel="Paid and picked up"
        cancelLabel="Not yet"
        onConfirm={() => {
          if (collecting) advance(collecting, "completed");
          setCollecting(null);
        }}
        onCancel={() => setCollecting(null)}
      >
        {collecting?.customerName} is paying cash at the counter. Confirm once you have the money:
        the order will be recorded as paid.
      </ConfirmDialog>
    </div>
  );
}

function SectionHeader({
  label,
  count,
  tone,
}: {
  label: string;
  count: number;
  tone: "ready" | "ink";
}) {
  return (
    <div className="flex items-center gap-2">
      <h2 className="text-[15px] font-semibold uppercase tracking-wide text-ink-soft">
        {label}
      </h2>
      <span
        className={clsx(
          "grid min-w-6 place-items-center rounded-full px-2 text-[13px] font-bold tabular-nums",
          tone === "ready" ? "bg-ready text-paper-raised" : "bg-ink text-paper",
        )}
      >
        {count}
      </span>
    </div>
  );
}

function ChannelIcon({ channel }: { channel: Order["channel"] }) {
  const Icon =
    channel === "dinein"
      ? ArmchairIcon
      : channel === "onsite"
        ? StorefrontIcon
        : ClockCountdownIcon;
  return <Icon size={14} weight="fill" />;
}

function minsAgo(from: number, now: number): string {
  const m = Math.max(0, Math.round((now - from) / 60000));
  if (m < 1) return "just now";
  if (m === 1) return "1 min ago";
  return `${m} mins ago`;
}

function OrderCard({
  order,
  now,
  onAdvance,
}: {
  order: Order;
  now: number;
  onAdvance: (order: Order, status: OrderStatus) => void;
}) {
  const isReady = order.status === "ready";
  // Each action wears its own colour so a barista scanning the board can tell a
  // card's stage at a glance: start it (neutral ink), ring it (amber), done
  // (green). A warm brown for "start" sat too close to the amber; neutral,
  // amber, green read like a traffic light. All tokens invert across light/dark,
  // so text-paper stays legible.
  const next: { status: OrderStatus; label: string; icon: React.ReactNode; bg: string } =
    order.status === "received"
      ? { status: "preparing", label: "Start preparing", icon: <ArrowRightIcon size={17} weight="bold" />, bg: "bg-ink" }
      : order.status === "preparing"
        ? { status: "ready", label: "Mark ready", icon: <BellRingingIcon size={17} weight="bold" />, bg: "bg-warn" }
        : { status: "completed", label: "Picked up", icon: <CheckIcon size={17} weight="bold" />, bg: "bg-ready" };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
      className={clsx(
        "flex flex-col rounded-[var(--radius-md)] border bg-paper-raised p-4",
        isReady ? "border-ready/40" : "border-line",
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[26px] font-bold leading-none tabular-nums text-ink">
            {order.code}
          </span>
          <p className="mt-1 flex items-center gap-1.5 text-[13.5px] text-ink-soft">
            <ChannelIcon channel={order.channel} />
            <span className="font-medium text-ink">{order.customerName}</span>
            {/* Dine-in is useless to a barista without the table. */}
            {order.channel === "dinein" && order.tableNumber && (
              <span className="rounded-full bg-paper-sunk px-2 py-0.5 text-[12px] font-semibold text-ink">
                Table {order.tableNumber}
              </span>
            )}
          </p>
        </div>
        <span className="text-[12.5px] tabular-nums text-ink-faint">
          {minsAgo(order.createdAt, now)}
        </span>
      </div>

      <ul className="mt-3 flex flex-1 flex-col gap-1.5 border-t border-line pt-3">
        {order.items.map((line) => (
          <li key={line.id} className="text-[14px] leading-snug">
            <span className="font-semibold text-ink">{line.qty}×</span>{" "}
            <span className="text-ink">{line.name}</span>
            {describeLine(line) && (
              <span className="block pl-5 text-[12.5px] text-ink-soft">
                {describeLine(line)}
              </span>
            )}
          </li>
        ))}
        {/* Hold every ticket to at least three item rows so a one-drink order
            reads at the same glanceable size as a fuller one; more than three
            items simply grows the ticket. */}
        {Array.from({ length: Math.max(0, 3 - order.items.length) }).map((_, i) => (
          <li key={`pad-${i}`} aria-hidden className="invisible text-[14px] leading-snug">
            0
          </li>
        ))}
      </ul>

      {/* Paid is the norm, so it's just the amount. Unpaid is the one that
          needs the barista: say the job, in the colour that means "you". */}
      <div className="mt-3 flex min-h-8 items-center border-t border-line pt-3">
        {order.paid ? (
          <span className="text-[13px] font-medium tabular-nums text-ink-soft">
            {peso(order.subtotal)}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warn/15 px-2.5 py-1 text-[13px] font-semibold text-warn">
            <MoneyIcon size={15} weight="fill" aria-hidden />
            Collect {peso(order.subtotal)} cash
          </span>
        )}
      </div>
      <button
        onClick={() => onAdvance(order, next.status)}
        className={clsx(
          "queue-action mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold text-paper",
          next.bg,
        )}
      >
        {next.label}
        <span className="queue-action-icon inline-flex">{next.icon}</span>
      </button>
    </motion.div>
  );
}
