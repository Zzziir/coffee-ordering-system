import { SiteHeader } from "@/components/site-header";
import { Bone, ProfileFormSkeleton, SkeletonPage } from "@/components/skeletons";

export default function Loading() {
  return (
    <SkeletonPage label="Loading your details">
      <SiteHeader back="/account" showBag={false} title="Edit profile" />
      <div className="mx-auto w-full max-w-md px-5 pt-8">
        <Bone className="h-7 w-36" />
        <Bone className="mt-2 h-4 w-full" />
        <ProfileFormSkeleton />
      </div>
    </SkeletonPage>
  );
}
