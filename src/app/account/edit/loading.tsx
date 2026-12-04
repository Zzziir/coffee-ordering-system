import { SiteHeader } from "@/components/site-header";
import { Bone, SkeletonPage } from "@/components/skeletons";

/** Edit profile: how you look on the left, your details on the right. */
export default function Loading() {
  return (
    <SkeletonPage label="Loading your details">
      <SiteHeader back="/account" showBag={false} title="Edit profile" wide />
      <div className="mx-auto w-full max-w-6xl px-5 pt-8 lg:px-8 lg:pt-10">
        <Bone className="h-8 w-44" />
        <Bone className="mt-2.5 h-4 w-64" />
        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
          <div className="flex flex-col items-center rounded-[var(--radius-xl)] border border-line bg-paper-raised p-6 sm:p-7">
            <Bone className="size-[104px] rounded-full" />
            <Bone className="mt-5 h-3.5 w-28" />
            <div className="mt-3 flex gap-2.5">
              {Array.from({ length: 6 }, (_, i) => (
                <Bone key={i} className="size-9 rounded-full" />
              ))}
            </div>
            <div className="mt-6 w-full border-t border-line pt-5">
              <Bone className="mx-auto h-4 w-32" />
              <Bone className="mx-auto mt-2 h-3.5 w-48" />
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <Bone className="h-4 w-24" />
            <div className="grid gap-3 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <Bone className="h-3.5 w-24" />
                  <Bone className="mt-2 h-12" />
                </div>
              ))}
            </div>
            <Bone className="mt-2 h-4 w-28" />
            <Bone className="h-12" />
            <Bone className="mt-2 h-14 rounded-full" />
          </div>
        </div>
      </div>
    </SkeletonPage>
  );
}
