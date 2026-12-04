import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getCustomer } from "@/lib/customer";
import { EditForm } from "./edit-form";

export const dynamic = "force-dynamic";

export default async function EditProfilePage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in?next=/account/edit");

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* The same wide header as the account page, so the back arrow and
          title sit where they do on every account screen. */}
      <SiteHeader back="/account" showBag={false} title="Edit profile" wide />

      <main data-stack-page className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 pt-8 lg:px-8 lg:pt-10">
        <h1 className="text-[26px] font-bold tracking-tight text-ink lg:text-[32px]">Your profile</h1>
        <p className="mt-1.5 max-w-[52ch] text-[15px] text-ink-soft">
          Your photo, your name, and the fun stuff.
        </p>

        <EditForm customer={customer} />
      </main>
    </div>
  );
}
