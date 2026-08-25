import { cookies } from "next/headers";
import { PRO_COOKIE } from "@/lib/constants";

export async function isProFromCookie() {
  const jar = await cookies();
  return jar.get(PRO_COOKIE)?.value === "1";
}

export function polarConfigured() {
  return Boolean(
    process.env.POLAR_ACCESS_TOKEN && process.env.POLAR_PRODUCT_ID,
  );
}

export function polarServer(): "sandbox" | "production" {
  return process.env.POLAR_SERVER === "production" ? "production" : "sandbox";
}

export function successUrl() {
  if (process.env.SUCCESS_URL) return process.env.SUCCESS_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}/success`;
  return "http://localhost:3000/success";
}

export function appOrigin(requestUrl?: string) {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  if (requestUrl) return new URL(requestUrl).origin;
  return "http://localhost:3000";
}
