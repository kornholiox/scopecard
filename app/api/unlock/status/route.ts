import { NextResponse } from "next/server";
import { isProFromCookie, polarConfigured } from "@/lib/entitlements";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    pro: await isProFromCookie(),
    polarConfigured: polarConfigured(),
    isDev: process.env.NODE_ENV === "development",
  });
}
