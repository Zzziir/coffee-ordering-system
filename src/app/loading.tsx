import { SiteNav } from "@/components/site-nav";
import { Bone, SkeletonPage } from "@/components/skeletons";

/**
 * Home (and any page without its own loading shape): the hero's outline, so
 * the page is there the moment it's tapped.
 */
export default function Loading() {
  return (
    <SkeletonPage label="Loading">
      <SiteNav />
      <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-5 pt-10 lg:grid-cols-2 lg:items-center lg:px-8 lg:pt-16">
        <div>
          <Bone className="h-8 w-56 rounded-full" />
          <Bone className="mt-6 h-14 w-[90%]" />
          <Bone className="mt-3 h-14 w-[70%]" />
          <Bone className="mt-6 h-4 w-full max-w-[46ch]" />
          <Bone className="mt-2 h-4 w-4/5 max-w-[40ch]" />
          <div className="mt-8 flex gap-3">
            <Bone className="h-14 w-44 rounded-full" />
            <Bone className="h-14 w-36 rounded-full" />
          </div>
          {/* The live opening-hours line, one per branch. */}
          <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:gap-6">
            <Bone className="h-4 w-52" />
            <Bone className="h-4 w-44" />
          </div>
        </div>
        <Bone className="aspect-[4/5] rounded-[var(--radius-xl)] lg:aspect-[4/4.6]" />
      </div>
    </SkeletonPage>
  );
}
