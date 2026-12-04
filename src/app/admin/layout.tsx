import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { Wordmark } from "@/components/brand";
import { ViewSwitch } from "@/components/view-switch";
import { LightCord } from "@/components/light-cord";
import { FlashToast } from "@/components/flash-toast";
import { ToastProvider } from "@/components/toast";
import { getCustomer } from "@/lib/customer";
import { getStaffMember, isAdmin, landingPath } from "@/lib/staff";
import { ProfileMenu } from "../staff/profile-menu";
import { profileOf } from "../staff/profile";
import { AdminNav } from "./admin-nav";
import { AdminSidebar } from "./admin-sidebar";
import { AdminAssistant } from "@/components/admin/admin-assistant";
import { ADMIN_CONTAINER, WORK_ACTIONS } from "@/components/admin/container";
import { clsx } from "@/lib/clsx";

export const dynamic = "force-dynamic";

/**
 * The back office. Admins are owners and managers on the staff roster, so this
 * shares the staff session — no separate login. proxy.ts checks someone is
 * signed in; the real authorisation is here. A barista is bounced to their
 * board, and anyone not on the roster goes to the staff sign-in: a signed-in
 * customer is told why, rather than being shown a bare login.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await getStaffMember();
  if (!staff) {
    const customer = await getCustomer();
    redirect(
      customer
        ? "/staff/sign-in?next=/admin&error=staff-only"
        : "/staff/sign-in?next=/admin",
    );
  }
  if (!isAdmin(staff)) redirect(landingPath(staff));

  return (
    <div className="admin-shell dashboard-surface flex min-h-[100dvh]">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/90 backdrop-blur-md">
          <div className={clsx(ADMIN_CONTAINER, "flex h-16 items-center justify-between")}>
            {/* From a landscape tablet up the wordmark heads the sidebar. */}
            <Link href="/admin" className="pressable tap-44 flex items-center gap-2.5 lg:hidden">
              <Wordmark className="text-[18px] text-ink" />
              <span className="hidden rounded-full bg-paper-sunk px-2.5 py-1 text-[12px] font-medium text-ink-soft sm:inline">
                Admin
              </span>
            </Link>
            <div className={clsx(WORK_ACTIONS, "ml-auto")}>
              {/* The one thing you come here to do, not a place: a button, in
                  the same spot at every width. */}
              <Link
                href="/admin/orders/new"
                className="log-order pressable tap-44 inline-flex h-10 items-center gap-1.5 rounded-full bg-coffee px-3 text-[14px] font-semibold text-paper-raised sm:px-4"
              >
                <PlusIcon size={16} weight="bold" aria-hidden className="log-order-icon" />
                Log order
              </Link>
              {/* On a phone the switch lives in the account card instead, where it
                  has room for its name. */}
              <ViewSwitch current="admin" staffHref={landingPath(staff)} className="hidden sm:flex" />
              <LightCord length="short" />
              <ProfileMenu {...profileOf(staff, "admin")} />
            </div>
          </div>
          <AdminNav />
        </header>

        {/* Inside the surface, so toasts and dialogs follow its dark mode. */}
        <ToastProvider>
          <Suspense>
            <FlashToast />
          </Suspense>
          {/* Bottom room for the assistant button, so it never sits on a
              page's last row. */}
          <main className={clsx(ADMIN_CONTAINER, "flex-1 pb-24 pt-6 lg:pt-8")}>{children}</main>
          <AdminAssistant />
        </ToastProvider>
      </div>
    </div>
  );
}
