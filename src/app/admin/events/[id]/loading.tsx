import { PageSkeleton } from "@/components/admin/page-skeleton";

export default function Loading() {
  return <PageSkeleton tiles={4} panels={2} rows={5} />;
}
