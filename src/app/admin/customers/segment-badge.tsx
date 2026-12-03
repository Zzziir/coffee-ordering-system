import { SEGMENT_HINT, SEGMENT_LABEL, type Segment } from "@/lib/crm";

/**
 * Only the standings worth a call get colour: "At risk" and "Lapsed". The rest
 * are the usual state of things and read as plain text, so the two that need
 * the owner stand out down the column.
 */
const NEEDS_ATTENTION = new Set<Segment>(["at-risk", "lapsed"]);

export function SegmentBadge({ segment }: { segment: Segment }) {
  if (!NEEDS_ATTENTION.has(segment)) {
    return (
      <span title={SEGMENT_HINT[segment]} className="whitespace-nowrap text-[13.5px] text-ink-soft">
        {SEGMENT_LABEL[segment]}
      </span>
    );
  }
  return (
    <span
      title={SEGMENT_HINT[segment]}
      className="inline-block whitespace-nowrap rounded-full bg-warn/15 px-2.5 py-1 text-[12px] font-semibold text-warn"
    >
      {SEGMENT_LABEL[segment]}
    </span>
  );
}
