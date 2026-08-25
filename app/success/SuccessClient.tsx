"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PRO_FLAG_KEY } from "@/lib/constants";

export function SuccessClient() {
  const searchParams = useSearchParams();
  const checkoutId =
    searchParams.get("checkoutId") || searchParams.get("checkout_id");
  const [state, setState] = useState<"working" | "ok" | "wait" | "error">(
    checkoutId ? "working" : "wait",
  );

  useEffect(() => {
    if (!checkoutId) return;
    let cancelled = false;

    async function confirm() {
      const res = await fetch("/api/unlock/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkoutId }),
      });
      if (cancelled) return;
      if (!res.ok) {
        setState("wait");
        return;
      }
      const data = (await res.json()) as { unlocked?: boolean };
      if (data.unlocked) {
        window.localStorage.setItem(PRO_FLAG_KEY, "1");
        setState("ok");
      } else {
        setState("wait");
      }
    }

    confirm().catch(() => setState("error"));
    return () => {
      cancelled = true;
    };
  }, [checkoutId]);

  return (
    <div className="max-w-lg">
      <p className="text-[0.7rem] uppercase tracking-[0.22em] text-muted">
        Polar checkout
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight">
        {state === "ok"
          ? "Pro is unlocked"
          : state === "working"
            ? "Confirming your yes…"
            : "Finish unlocking"}
      </h1>
      <p className="mt-4 leading-relaxed text-muted">
        {state === "ok"
          ? "This browser now has unlimited briefs, no watermark, PDF export, and optional logo. Lifetime, one-time."
          : state === "working"
            ? "Checking the Polar checkout. This page will unlock Scopecard in this browser."
            : "If you just paid, wait a moment and refresh. Polar may still be settling the order. Webhooks also record the purchase."}
      </p>
      {state === "error" ? (
        <p className="mt-3 text-sm text-seal">
          Could not reach Polar to verify. Refresh, or confirm the webhook is
          configured.
        </p>
      ) : null}
      <p className="mt-8">
        <Link
          href="/new"
          className="bg-ink px-5 py-3 text-xs uppercase tracking-[0.16em] text-paper"
        >
          Create a brief
        </Link>
      </p>
    </div>
  );
}
