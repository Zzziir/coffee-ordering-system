import { SiteHeader } from "@/components/site-header";
import { Bone, ProfileFormSkeleton, SkeletonPage } from "@/components/skeletons";

export default function Loading() {
  return (
    <SkeletonPage label="Loading your details">
      <SiteHeader back="/account" showBag={false} title="Edit profile" wide />
      <div className="mx-auto w-full max-w-6xl px-5 pt-8 lg:px-8 lg:pt-10">
        <Bone className="h-7 w-36" />
        <Bone className="mt-2 h-4 w-full" />
        <ProfileFormSkeleton />
      </div>
    </SkeletonPage>
  );
}
