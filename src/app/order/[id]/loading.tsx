import { SiteNav } from "@/components/site-nav";
import { Bone, SkeletonPage } from "@/components/skeletons";

/** Order tracking: the pickup code, the three steps, then what's in it. */
export default function Loading() {
  return (
    <SkeletonPage label="Loading your order">
      <SiteNav />
      <div className="mx-auto w-full max-w-xl px-5 pt-10">
        <Bone className="mx-auto h-4 w-32" />
        <Bone className="mx-auto mt-4 h-16 w-40" />
        <div className="mt-8 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <Bone key={i} className="h-2 rounded-full" />
          ))}
        </div>
        <Bone className="mt-8 h-40 rounded-[var(--radius-lg)]" />
        <Bone className="mt-5 h-28 rounded-[var(--radius-lg)]" />
      </div>
    </SkeletonPage>
  );
}
