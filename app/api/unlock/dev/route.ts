import { NextResponse } from "next/server";
import { PRO_COOKIE, PRO_MAX_AGE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Dev unlock is disabled" }, { status: 403 });
  }

  const response = NextResponse.json({ unlocked: true, fake: true });
  response.cookies.set(PRO_COOKIE, "1", {
    path: "/",
    maxAge: PRO_MAX_AGE,
    sameSite: "lax",
    httpOnly: true,
    secure: false,
  });
  return response;
}
