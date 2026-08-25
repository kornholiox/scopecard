import { readyDb } from "@/lib/db";
import { newId } from "@/lib/tokens";

type PaidOrder = {
  id: string;
  checkoutId?: string | null;
  customerId?: string | null;
  paid?: boolean;
  customer?: { email?: string | null } | null;
};

export async function recordPaidOrder(order: PaidOrder) {
  const db = await readyDb();
  await db.execute({
    sql: `INSERT INTO purchases (id, checkout_id, order_id, customer_id, email, created_at)
          VALUES (?, ?, ?, ?, ?, ?)
          ON CONFLICT(order_id) DO NOTHING`,
    args: [
      newId(),
      order.checkoutId ?? null,
      order.id,
      order.customerId ?? null,
      order.customer?.email ?? null,
      new Date().toISOString(),
    ],
  });
}

export async function findPurchaseByCheckoutId(checkoutId: string) {
  const db = await readyDb();
  const result = await db.execute({
    sql: "SELECT checkout_id FROM purchases WHERE checkout_id = ?",
    args: [checkoutId],
  });
  return result.rows.length > 0;
}
