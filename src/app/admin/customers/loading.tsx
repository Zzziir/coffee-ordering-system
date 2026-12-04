import { PageSkeleton } from "@/components/admin/page-skeleton";

export default function Loading() {
  return <PageSkeleton summary lists={2} toolbar rows={8} />;
}
