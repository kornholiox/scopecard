import { Checkout } from "@polar-sh/nextjs";
import { NextRequest, NextResponse } from "next/server";
import { polarConfigured, polarServer, successUrl } from "@/lib/entitlements";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  const productId = process.env.POLAR_PRODUCT_ID;

  if (!accessToken || !productId || !polarConfigured()) {
    const url = new URL("/", request.url);
    url.searchParams.set("polar", "missing");
    return NextResponse.redirect(url);
  }

  const incoming = new URL(request.url);
  if (!incoming.searchParams.get("products")) {
    incoming.searchParams.set("products", productId);
  }

  const checkout = Checkout({
    accessToken,
    successUrl: successUrl(),
    returnUrl: new URL("/", request.url).toString(),
    server: polarServer(),
    theme: "light",
  });

  return checkout(new NextRequest(incoming, request));
}
