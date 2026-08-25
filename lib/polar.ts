import { Polar } from "@polar-sh/sdk";
import { polarServer } from "@/lib/entitlements";
import { findPurchaseByCheckoutId } from "@/lib/purchases";

export function getPolar() {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  if (!accessToken) return null;
  return new Polar({
    accessToken,
    server: polarServer(),
  });
}

export async function checkoutUnlocksPro(checkoutId: string) {
  if (await findPurchaseByCheckoutId(checkoutId)) return true;

  const polar = getPolar();
  if (!polar) return false;

  const checkout = await polar.checkouts.get({ id: checkoutId });
  return checkout.status === "succeeded" || checkout.status === "confirmed";
}
