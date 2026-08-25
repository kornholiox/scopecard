"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { approveBriefAction } from "@/app/actions";

export function ApproveButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function approve() {
    setPending(true);
    setError(null);
    const result = await approveBriefAction(slug, navigator.userAgent);
    if (!result.ok) {
      setError(result.error);
      setPending(false);
      return;
    }
    router.refresh();
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="bg-seal px-5 py-3 text-xs uppercase tracking-[0.18em] text-paper"
      >
        Approve this scope
      </button>
    );
  }

  return (
    <div className="max-w-md space-y-3">
      <p className="text-sm leading-relaxed text-muted">
        This stores the time of your yes and a note of the browser you used. It
        is a lightweight confirmation, not a legal signature.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={approve}
          disabled={pending}
          className="bg-seal px-5 py-3 text-xs uppercase tracking-[0.18em] text-paper disabled:opacity-60"
        >
          {pending ? "Saving…" : "Yes, approve"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="border border-rule px-5 py-3 text-xs uppercase tracking-[0.18em] text-muted"
        >
          Back
        </button>
      </div>
      {error ? <p className="text-sm text-seal">{error}</p> : null}
    </div>
  );
}
