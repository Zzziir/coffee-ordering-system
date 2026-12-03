import type { Branch } from "./branches";
import type { PaymentMethod } from "./types";

/**
 * GCash, Maya and card are not connected to a payment provider yet: an order
 * placed with one is saved as paid without charging anyone. So customers only
 * see them where an environment opts in to the demo (staging sets
 * NEXT_PUBLIC_DEMO_PAYMENTS=1). Unset, which is production, means cash only,
 * so a missing variable can never hand out free coffee.
 *
 * Staff logging a sale in the back office still pick from the branch's full
 * list: there they record a payment they have seen land.
 */
export const DEMO_ONLINE_PAYMENTS = process.env.NEXT_PUBLIC_DEMO_PAYMENTS === "1";

/** The methods a customer may choose at checkout for this branch. */
export function customerPayments(branch: Branch): PaymentMethod[] {
  if (DEMO_ONLINE_PAYMENTS) return branch.payments;
  return branch.payments.filter((method) => method === "cash");
}

/** Online methods the branch takes that checkout is holding back for now. */
export function comingSoonPayments(branch: Branch): PaymentMethod[] {
  const offered = customerPayments(branch);
  return branch.payments.filter((method) => !offered.includes(method));
}
