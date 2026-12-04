import { Bone, ProfileFormSkeleton, SkeletonPage, WorkBarSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <SkeletonPage label="Loading your profile" className="dashboard-surface">
      <WorkBarSkeleton />
      <div className="mx-auto w-full max-w-xl px-5 pt-10 sm:px-6">
        <Bone className="h-9 w-48" />
        <Bone className="mt-3 h-4 w-full" />
        <ProfileFormSkeleton />
      </div>
    </SkeletonPage>
  );
}
