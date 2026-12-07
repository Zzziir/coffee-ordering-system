import { SiteHeader } from "@/components/site-header";
import { Bone, SkeletonPage } from "@/components/skeletons";

/** Your account: who you are, three numbers, the stamp card, then orders. */
export default function Loading() {
  return (
    <SkeletonPage label="Loading your account">
      <SiteHeader back="/" showBag={false} title="Account" wide />
      <div className="mx-auto w-full max-w-6xl px-5 pt-6 lg:px-8 lg:pt-10">
        {/* The profile card: band, avatar over its edge, name, Edit profile. */}
        <div className="overflow-hidden rounded-[var(--radius-xl)] border border-line bg-paper-raised">
          <div className="h-20 bg-paper-sunk sm:h-24" />
          <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:gap-5 sm:px-7 sm:pb-6">
            <Bone className="-mt-11 size-[88px] shrink-0 rounded-full ring-4 ring-paper-raised sm:-mt-12" />
            <div className="flex-1">
              <Bone className="h-7 w-40" />
              <Bone className="mt-2 h-4 w-56" />
            </div>
            <Bone className="h-11 w-36 rounded-full" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 lg:mt-8 lg:gap-4">
          {[0, 1, 2].map((i) => (
            <Bone key={i} className="h-24 rounded-[var(--radius-md)]" />
          ))}
        </div>
        <Bone className="mt-5 h-48 rounded-[var(--radius-lg)]" />
        <Bone className="mt-5 h-40 rounded-[var(--radius-lg)]" />
      </div>
    </SkeletonPage>
  );
}
