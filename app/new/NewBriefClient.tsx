"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createBriefAction } from "@/app/actions";
import { BriefForm } from "@/components/BriefForm";
import { UnlockControls } from "@/components/UnlockControls";
import { FREE_COUNT_KEY, PRO_FLAG_KEY } from "@/lib/constants";
import type { BriefInput } from "@/lib/types";

export function NewBriefClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const used = window.localStorage.getItem(FREE_COUNT_KEY) === "1";
    const pro = window.localStorage.getItem(PRO_FLAG_KEY) === "1";
    if ((used && !pro) || searchParams.get("paywall") === "1") {
      fetch("/api/unlock/status")
        .then((res) => res.json())
        .then((status: { pro: boolean }) => {
          if (!status.pro && !pro) setBlocked(true);
        })
        .catch(() => {
          if (used && !pro) setBlocked(true);
        });
    }
  }, [searchParams]);

  async function onSubmit(values: BriefInput & { devPro?: boolean }) {
    const result = await createBriefAction(values);
    if (!result.ok) return result.error;
    if (values.devPro || window.localStorage.getItem(PRO_FLAG_KEY) === "1") {
      // Pro creates do not consume the free slot.
    } else {
      window.localStorage.setItem(FREE_COUNT_KEY, "1");
    }
    router.push(`/e/${result.editToken}?created=1`);
    return null;
  }

  if (blocked) {
    return (
      <div className="border border-rule bg-card p-6 sm:p-8">
        <h1 className="font-serif text-3xl tracking-tight">
          Your free brief is used
        </h1>
        <p className="mt-3 max-w-md text-muted">
          This browser already created one free, watermarked brief. Unlock Pro
          for $19 lifetime — unlimited briefs, no watermark, PDF, optional logo.
        </p>
        <div className="mt-6">
          <UnlockControls variant="stack" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-serif text-3xl tracking-tight sm:text-4xl">
        Write the brief
      </h1>
      <p className="mt-3 max-w-lg text-muted">
        Keep it to one page. The client should be able to approve from a phone.
      </p>
      <div className="mt-8 border border-rule bg-card p-5 sm:p-8">
        <BriefForm submitLabel="Create brief" onSubmit={onSubmit} />
      </div>
    </div>
  );
}
