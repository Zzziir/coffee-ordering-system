import {
  HandshakeIcon,
  ConfettiIcon,
  MapPinIcon,
  CalendarBlankIcon,
  UsersThreeIcon,
  ClockCountdownIcon,
  EnvelopeSimpleIcon,
  PhoneIcon,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { INQUIRY_STATUSES, listInquiries, type Inquiry, type InquiryKind } from "@/lib/inquiries";
import { clsx } from "@/lib/clsx";
import { paginate } from "@/lib/paginate";
import { hrefWith } from "@/components/admin/format";
import { FilterSelect } from "@/components/admin/filter-select";
import { EmptyState, FilterPills, Pagination, StickyHeader } from "@/components/admin/report-ui";
import { StatusControl } from "./status-control";

export const dynamic = "force-dynamic";

const stamp = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const eventDateFmt = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const PATH = "/admin/inquiries";
const PAGE_SIZE = 10;

const STATUS_LABEL = { new: "New", contacted: "Contacted", closed: "Closed" } as const;
const KINDS: { id: InquiryKind; label: string }[] = [
  { id: "franchise", label: "Franchise" },
  { id: "event", label: "Event cart" },
];

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; kind?: string; page?: string }>;
}) {
  const params = await searchParams;
  const inquiries = await listInquiries();
  const open = inquiries.filter((i) => i.status !== "closed").length;

  const status = INQUIRY_STATUSES.find((s) => s === params.status);
  const kind = KINDS.find((k) => k.id === params.kind)?.id;
  // Counts follow the other filter, so each pill says what it would show.
  const ofKind = inquiries.filter((i) => !kind || i.kind === kind);
  const ofStatus = inquiries.filter((i) => !status || i.status === status);
  const shown = ofKind.filter((i) => !status || i.status === status);

  const query = { status: params.status, kind: params.kind };
  const page = paginate(shown, params.page, PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6">
      <StickyHeader
        title="Inquiries"
        sub={
          <>
            Franchise and event coffee cart leads from the contact page.
            {inquiries.length > 0 && (
              <>
                {" "}
                <span className="font-medium text-ink">{open}</span> still open of{" "}
                {inquiries.length}.
              </>
            )}
          </>
        }
        toolbar={
          inquiries.length > 0 && (
            <>
              <FilterPills
                label="Status"
                options={[
                  { href: hrefWith(PATH, query, { status: undefined }), label: `All ${ofKind.length}`, active: !status },
                  ...INQUIRY_STATUSES.map((s) => ({
                    href: hrefWith(PATH, query, { status: s }),
                    label: `${STATUS_LABEL[s]} ${ofKind.filter((i) => i.status === s).length}`,
                    active: s === status,
                  })),
                ]}
              />
              <FilterSelect
                label="Kind"
                name="kind"
                value={kind ?? ""}
                path={PATH}
                query={query}
                options={[
                  { value: "", label: `Any (${ofStatus.length})` },
                  ...KINDS.map((k) => {
                    const count = ofStatus.filter((i) => i.kind === k.id).length;
                    return { value: k.id, label: `${k.label} (${count})`, disabled: !count && k.id !== kind };
                  }),
                ]}
              />
            </>
          )
        }
      />

      {inquiries.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-dashed border-line bg-paper-raised px-6 py-16 text-center">
          <p className="text-[15px] font-medium text-ink">No inquiries yet.</p>
          <p className="mx-auto mt-1.5 max-w-[38ch] text-[14px] text-ink-soft">
            When someone reaches out through the contact page about franchising or
            an event cart, their message lands here.
          </p>
        </div>
      ) : (
        <section id="leads" className="flex scroll-mt-[calc(var(--admin-header-h)+4.5rem)] flex-col gap-4">

          {shown.length === 0 ? (
            <EmptyState title="No inquiries match.">
              Nothing fits those filters.{" "}
              <Link href={PATH} className="tap-dim font-semibold text-coffee">
                Show every inquiry
              </Link>
              .
            </EmptyState>
          ) : (
            // One inbox: rows split by hairlines rather than each in a card.
            <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-lg)] border border-line bg-paper-raised">
              {page.rows.map((i) => (
                <InquiryCard key={i.id} inquiry={i} />
              ))}
            </ul>
          )}

          <Pagination
            page={page}
            noun="inquiry"
            nounPlural="inquiries"
            hrefFor={(n) => `${hrefWith(PATH, query, { page: n > 1 ? String(n) : undefined })}#leads`}
          />
        </section>
      )}
    </div>
  );
}

function InquiryCard({ inquiry: i }: { inquiry: Inquiry }) {
  const franchise = i.kind === "franchise";
  const Icon = franchise ? HandshakeIcon : ConfettiIcon;

  return (
    <li className={clsx("relative px-5 py-5 transition-colors hover:bg-paper-sunk/40 sm:px-6", i.status === "closed" && "opacity-65")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[15.5px] font-semibold text-ink">
            {/* New is the one to act on, so only it is marked. */}
            {i.status === "new" && <span aria-label="New" className="size-2 shrink-0 rounded-full bg-coffee" />}
            {i.name}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ink-faint">
            <Icon size={14} weight="regular" aria-hidden className="text-coffee" />
            {franchise ? "Franchise" : "Event cart"} · {stamp.format(i.createdAt)}
          </p>
        </div>
        <StatusControl id={i.id} name={i.name} status={i.status} />
      </div>

      {/* Contact + the fields that came with this kind of lead. */}
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] text-ink-soft">
        <DetailLink icon={<EnvelopeSimpleIcon size={15} weight="fill" />} href={`mailto:${i.email}`}>
          {i.email}
        </DetailLink>
        {i.phone && (
          <DetailLink icon={<PhoneIcon size={15} weight="fill" />} href={`tel:${i.phone}`}>
            {i.phone}
          </DetailLink>
        )}
        {franchise ? (
          <>
            {i.preferredArea && (
              <Detail icon={<MapPinIcon size={15} weight="fill" />}>{i.preferredArea}</Detail>
            )}
            {i.timeline && (
              <Detail icon={<ClockCountdownIcon size={15} weight="fill" />}>{i.timeline}</Detail>
            )}
          </>
        ) : (
          <>
            {i.eventType && <Detail icon={<ConfettiIcon size={15} weight="fill" />}>{i.eventType}</Detail>}
            {i.eventDate && (
              <Detail icon={<CalendarBlankIcon size={15} weight="fill" />}>
                {eventDateFmt.format(Date.parse(`${i.eventDate}T00:00:00+08:00`))}
              </Detail>
            )}
            {i.venue && <Detail icon={<MapPinIcon size={15} weight="fill" />}>{i.venue}</Detail>}
            {i.guestCount != null && (
              <Detail icon={<UsersThreeIcon size={15} weight="fill" />}>
                {i.guestCount} guests
              </Detail>
            )}
          </>
        )}
      </div>

      {i.message && (
        <p className="mt-3 border-l-2 border-line pl-3 text-[14px] leading-relaxed text-ink">
          {i.message}
        </p>
      )}
    </li>
  );
}

function Detail({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="text-coffee">{icon}</span>
      {children}
    </span>
  );
}

function DetailLink({
  icon,
  href,
  children,
}: {
  icon: React.ReactNode;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} className="pressable inline-flex items-center gap-1.5 hover:text-ink">
      <span className="text-coffee">{icon}</span>
      {children}
    </a>
  );
}
