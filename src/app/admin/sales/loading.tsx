import { PageSkeleton } from "@/components/admin/page-skeleton";

export default function Loading() {
  return <PageSkeleton toolbar summary chart lists={2} rows={0} />;
}
