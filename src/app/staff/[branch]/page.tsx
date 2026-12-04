import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { BranchLockup } from "@/components/branch-lockup";
import { BranchSwitch } from "@/components/branch-switch";
import { StaffQueue } from "@/components/staff-queue";
import { ToastProvider } from "@/components/toast";
import { ViewSwitch } from "@/components/view-switch";
import { LightCord } from "@/components/light-cord";
import { WORK_ACTIONS, WORK_BAR } from "@/components/admin/container";
import { ensureDemoSeed, listActiveOrders } from "@/lib/store";
import { getBranch, isBranchId } from "@/lib/branches";
import { canAccessBranch, getStaffMember, isAdmin, landingPath } from "@/lib/staff";
import { ProfileMenu } from "../profile-menu";
import { profileOf } from "../profile";

export const dynamic = "force-dynamic";

/**
 * One branch's barista board.
 *
 * A barista may only open their own store; owners may open any. The check is
 * here rather than in proxy.ts on purpose — proxy only asks "is anyone signed
 * in", and a matcher change must not be able to quietly unlock a branch.
 */
export default async function StaffBranchPage({
  params,
}: {
  params: Promise<{ branch: string }>;
}) {
  const { branch: branchParam } = await params;
  if (!isBranchId(branchParam)) notFound();

  const branch = getBranch(branchParam);

  const staff = await getStaffMember();
  if (!staff) redirect(`/staff/sign-in?next=/staff/${branch.id}`);
  if (!canAccessBranch(staff, branch.id)) {
    return <WrongBranch staffName={staff.name} branchName={branch.lockupName} home={landingPath(staff)} />;
  }

  // Seed a couple of in-flight orders so the board isn't empty for a first look.
  await ensureDemoSeed();
  const orders = await listActiveOrders(branch.id);

  return (
    <div className="dashboard-surface min-h-[100dvh]">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
        <div className={WORK_BAR}>
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link href={landingPath(staff)} className="pressable tap-44 shrink-0">
              <BranchLockup branch={branch} className="h-6 text-[18px] text-ink" />
            </Link>
            {staff.role === "owner" ? (
              <BranchSwitch current={branch.id} />
            ) : (
              <span className="rounded-full bg-paper-sunk px-2.5 py-1 text-[12px] font-medium text-ink-soft">
                {branch.name}
              </span>
            )}
          </div>
          <div className={WORK_ACTIONS}>
            <span className="flex items-center gap-2 text-[13px] font-medium text-ink-soft">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-ready opacity-60" />
                <span className="relative inline-flex size-2.5 rounded-full bg-ready" />
              </span>
              <span className="sr-only sm:not-sr-only">Live</span>
            </span>
            {isAdmin(staff) && <ViewSwitch current="staff" staffHref={landingPath(staff)} className="hidden sm:flex" />}
            <LightCord length="short" />
            <ProfileMenu {...profileOf(staff, "staff")} />
          </div>
        </div>
      </header>

      <ToastProvider>
        <StaffQueue branchId={branch.id} initial={orders} />
      </ToastProvider>
    </div>
  );
}

function WrongBranch({
  staffName,
  branchName,
  home,
}: {
  staffName: string;
  branchName: string;
  home: string;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-5 text-center">
      <Wordmark className="text-[18px] text-ink" />
      <h1 className="mt-6 text-[20px] font-bold tracking-tight text-ink">
        That&apos;s not your branch
      </h1>
      <p className="mt-2 max-w-sm text-[15px] text-ink-soft">
        {staffName}, your account isn&apos;t set up for {branchName}. Ask an
        owner if you need to cover a shift there.
      </p>
      <Link
        href={home}
        className="pressable mt-7 flex h-12 items-center justify-center rounded-full bg-ink px-7 text-[15px] font-semibold text-paper"
      >
        Back to your queue
      </Link>
    </div>
  );
}
