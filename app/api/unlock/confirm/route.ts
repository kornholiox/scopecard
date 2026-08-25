import { NextRequest, NextResponse } from "next/server";
import { PRO_COOKIE, PRO_MAX_AGE } from "@/lib/constants";
import { checkoutUnlocksPro } from "@/lib/polar";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    checkoutId?: string;
  } | null;
  const checkoutId = body?.checkoutId?.trim();
  if (!checkoutId) {
    return NextResponse.json({ error: "Missing checkoutId" }, { status: 400 });
  }

  try {
    const ok = await checkoutUnlocksPro(checkoutId);
    if (!ok) {
      return NextResponse.json({ unlocked: false }, { status: 402 });
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not verify checkout" }, { status: 502 });
  }

  const response = NextResponse.json({ unlocked: true });
  response.cookies.set(PRO_COOKIE, "1", {
    path: "/",
    maxAge: PRO_MAX_AGE,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
