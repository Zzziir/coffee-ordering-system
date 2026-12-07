import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { StackLink } from "@/components/stack-navigation";
import { getBranch } from "@/lib/branches";
import { peso } from "@/lib/menu";
import { STATUS_LABEL, type Order } from "@/lib/types";

const dateFmt = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** One past order: its code, where and how much, when and what; opens the order. */
export function OrderRow({ order }: { order: Order }) {
  const count = order.items.reduce((n, l) => n + l.qty, 0);
  return (
    <li>
      <StackLink
        href={`/order/${order.id}`}
        direction="push"
        className="tap-dim group flex items-center gap-3 rounded-[var(--radius-md)] px-2 py-3 transition-colors hover:bg-paper-sunk/60"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-coffee-tint/70 text-[14px] font-bold text-coffee">
          {order.code}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold text-ink">
            {getBranch(order.branchId).name} · {peso(order.subtotal)}
          </span>
          <span className="block text-[12.5px] text-ink-soft">
            {dateFmt.format(order.createdAt)} · {count} {count === 1 ? "item" : "items"} · {STATUS_LABEL[order.status]}
          </span>
        </span>
        <CaretRightIcon
          size={17}
          weight="bold"
          className="shrink-0 text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </StackLink>
    </li>
  );
}
