import { getBranch } from "@/lib/branches";
import { initialsOf } from "@/lib/avatar";
import { isAdmin, landingPath, type StaffMember } from "@/lib/staff";
import { ROLE_LABEL } from "@/lib/team-rules";
import type { ProfileMenuProps } from "./profile-menu";

/**
 * What the account menu shows for someone on the roster, on a given screen.
 * Admins get a way to the other half of the app (on a phone the Staff/Admin
 * switch lives here rather than in the bar).
 */
export function profileOf(staff: StaffMember, view: "staff" | "admin" | "profile"): ProfileMenuProps {
  const board = { label: "Barista board", href: landingPath(staff), icon: "board" as const };
  const office = { label: "Back office", href: "/admin", icon: "office" as const };
  const places =
    view === "admin" ? [board] : view === "staff" ? (isAdmin(staff) ? [office] : []) : isAdmin(staff) ? [board, office] : [board];

  return {
    name: staff.name,
    initials: initialsOf(staff.name),
    avatarUrl: staff.avatarUrl,
    avatarColor: staff.avatarColor,
    detail: `${ROLE_LABEL[staff.role]} · ${staff.branchId === null ? "All branches" : getBranch(staff.branchId).name}`,
    places,
  };
}
