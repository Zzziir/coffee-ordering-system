import { getBranch } from "@/lib/branches";
import type { StaffMember } from "@/lib/staff";
import { ROLE_LABEL } from "@/lib/team-rules";
import { initials } from "@/components/admin/format";

/** What the account menu shows for someone on the roster. */
export function profileOf(staff: StaffMember) {
  const where = staff.branchId === null ? "All branches" : getBranch(staff.branchId).name;
  return { name: staff.name, initials: initials(staff.name), detail: `${ROLE_LABEL[staff.role]} · ${where}` };
}
