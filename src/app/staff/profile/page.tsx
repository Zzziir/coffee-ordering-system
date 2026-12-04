import Link from "next/link";
import { redirect } from "next/navigation";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { Wordmark } from "@/components/brand";
import { LightCord } from "@/components/light-cord";
import { WORK_ACTIONS, WORK_BAR } from "@/components/admin/container";
import { initialsOf } from "@/lib/avatar";
import { getStaffMember, homePath, isAdmin } from "@/lib/staff";
import { ProfileMenu } from "../profile-menu";
import { profileOf } from "../profile";
import { StaffProfileForm } from "./profile-form";

export const dynamic = "force-dynamic";

/**
 * A teammate's own profile: how they show up (photo or colour, name) and, for
 * owners and managers, what signing in opens. Role and branch are the owner's
 * to set, in Team, so they're shown here but not edited.
 */
export default async function StaffProfilePage() {
  const staff = await getStaffMember();
  if (!staff) redirect("/staff/sign-in?next=/staff/profile");
  const menu = profileOf(staff, "profile");

  return (
    <div className="dashboard-surface min-h-[100dvh]">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
        <div className={WORK_BAR}>
          <div className="flex min-w-0 items-center gap-1">
            <Link
              href={homePath(staff)}
              aria-label="Back"
              className="pressable -ml-2.5 grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink"
            >
              <CaretLeftIcon size={20} weight="bold" />
            </Link>
            <Wordmark className="text-[18px] text-ink" />
          </div>
          <div className={WORK_ACTIONS}>
            <LightCord length="short" />
            <ProfileMenu {...menu} />
          </div>
        </div>
      </header>

      <main className="settle mx-auto w-full max-w-xl px-5 pb-20 pt-10 sm:px-6">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.025em] text-ink sm:text-[32px]">Your profile</h1>
        <p className="mt-2 text-[15.5px] text-ink-soft">How you show up on the board and in the back office.</p>
        <p className="mt-4 inline-flex rounded-full bg-paper-sunk px-3 py-1 text-[13px] font-medium text-ink-soft">
          {menu.detail} · {staff.email}
        </p>

        <StaffProfileForm
          name={staff.name}
          initials={initialsOf(staff.name)}
          avatarUrl={staff.avatarUrl}
          avatarColor={staff.avatarColor}
          home={staff.home}
          canChooseHome={isAdmin(staff)}
        />

        <p className="mt-6 text-center text-[13px] text-ink-faint">
          Your role and branch are set by the owner, in Team.
        </p>
      </main>
    </div>
  );
}
