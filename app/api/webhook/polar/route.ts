import { Webhooks } from "@polar-sh/nextjs";
import { NextRequest, NextResponse } from "next/server";
import { recordPaidOrder } from "@/lib/purchases";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const webhookSecret = process.env.POLAR_WEBHOOK_SECRET;

const polarWebhooks = webhookSecret
  ? Webhooks({
      webhookSecret,
      onOrderPaid: async (payload) => {
        await recordPaidOrder(payload.data);
      },
      onOrderCreated: async (payload) => {
        if (payload.data.paid) {
          await recordPaidOrder(payload.data);
        }
      },
    })
  : null;

export async function POST(request: NextRequest) {
  if (!polarWebhooks) {
    return NextResponse.json(
      { error: "Polar webhook is not configured" },
      { status: 503 },
    );
  }
  return polarWebhooks(request);
}
