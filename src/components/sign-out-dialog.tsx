"use client";

import { useTransition } from "react";
import { ConfirmDialog } from "./confirm-dialog";

/**
 * "Sign out?" before it happens, for every Sign out in the app: a stray tap on
 * a phone shouldn't end a session. `signOut` is the server action for the
 * kind of account (customer or staff); it redirects to that sign-in page.
 */
export function SignOutDialog({
  open,
  onClose,
  signOut,
  children,
}: {
  open: boolean;
  onClose: () => void;
  signOut: () => Promise<void>;
  /** One line on what signing out means for this person. */
  children: React.ReactNode;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <ConfirmDialog
      open={open}
      title="Sign out?"
      confirmLabel="Sign out"
      pendingLabel="Signing out…"
      pending={pending}
      onConfirm={() => startTransition(() => signOut())}
      onCancel={onClose}
    >
      {children}
    </ConfirmDialog>
  );
}
