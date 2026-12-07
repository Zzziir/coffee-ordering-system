import { SiteHeader } from "@/components/site-header";
import { Bone, SkeletonPage } from "@/components/skeletons";

/** Your orders: the title and count, then a month of rows. */
export default function Loading() {
  return (
    <SkeletonPage label="Loading your orders">
      <SiteHeader back="/account" showBag={false} title="Your orders" wide />
      <div className="mx-auto w-full max-w-6xl px-5 pt-8 lg:px-8 lg:pt-10">
        <Bone className="h-8 w-44" />
        <Bone className="mt-2.5 h-4 w-40" />
        <div className="mt-8 max-w-3xl">
          <Bone className="h-4 w-32" />
          <div className="mt-3 flex flex-col divide-y divide-line border-t border-line">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 py-3">
                <Bone className="size-11 shrink-0 rounded-full" />
                <div className="flex-1">
                  <Bone className="h-4 w-48" />
                  <Bone className="mt-2 h-3 w-64" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonPage>
  );
}
