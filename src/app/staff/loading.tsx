import { Bone, SkeletonPage, WorkBarSkeleton } from "@/components/skeletons";

/** The barista board (and the owner's branch list): tickets in two lanes. */
export default function Loading() {
  return (
    <SkeletonPage label="Loading the board" className="dashboard-surface">
      <WorkBarSkeleton />
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-5 pt-8 md:grid-cols-2 md:px-6">
        {[0, 1].map((lane) => (
          <div key={lane} className="flex flex-col gap-4">
            <Bone className="h-5 w-32" />
            {[0, 1].map((i) => (
              <Bone key={i} className="h-44 rounded-[var(--radius-lg)]" />
            ))}
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}
