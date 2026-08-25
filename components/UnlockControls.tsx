"use client";

import { useEffect, useState } from "react";
import { PRO_FLAG_KEY } from "@/lib/constants";

type Status = {
  pro: boolean;
  polarConfigured: boolean;
  isDev: boolean;
};

export function UnlockControls({
  variant = "row",
}: {
  variant?: "row" | "stack";
}) {
  const [status, setStatus] = useState<Status | null>(null);
  const [localPro, setLocalPro] = useState(false);

  useEffect(() => {
    setLocalPro(window.localStorage.getItem(PRO_FLAG_KEY) === "1");
    fetch("/api/unlock/status")
      .then((res) => res.json())
      .then(setStatus)
      .catch(() =>
        setStatus({ pro: false, polarConfigured: false, isDev: false }),
      );
  }, []);

  const unlocked = Boolean(status?.pro || localPro);

  async function fakeUnlock() {
    const res = await fetch("/api/unlock/dev", { method: "POST" });
    if (!res.ok) return;
    window.localStorage.setItem(PRO_FLAG_KEY, "1");
    setLocalPro(true);
    setStatus((current) =>
      current
        ? { ...current, pro: true }
        : { pro: true, polarConfigured: false, isDev: true },
    );
  }

  if (unlocked) {
    return (
      <p className="text-sm text-muted">
        Pro is unlocked in this browser — unlimited briefs, no watermark, PDF,
        logo.
      </p>
    );
  }

  return (
    <div
      className={
        variant === "stack"
          ? "space-y-3"
          : "flex flex-wrap items-center gap-3"
      }
    >
      <a
        href="/checkout"
        className="bg-ink px-5 py-3 text-xs uppercase tracking-[0.16em] text-paper"
      >
        Unlock Pro — $19
      </a>
      {status?.isDev ? (
        <button
          type="button"
          onClick={fakeUnlock}
          className="border border-dashed border-seal px-4 py-3 text-xs uppercase tracking-[0.14em] text-seal"
        >
          Dev: fake Pro unlock
        </button>
      ) : null}
      {status && !status.polarConfigured && !status.isDev ? (
        <p className="text-xs text-muted">
          Polar is not configured on this deploy yet. The $19 checkout will
          light up once keys are set.
        </p>
      ) : null}
    </div>
  );
}

export function CreateCta() {
  const [href, setHref] = useState("/new");

  useEffect(() => {
    const used = window.localStorage.getItem("scopecard_free_count") === "1";
    const pro = window.localStorage.getItem(PRO_FLAG_KEY) === "1";
    if (used && !pro) setHref("/new?paywall=1");
  }, []);

  return (
    <a
      href={href}
      className="bg-ink px-5 py-3 text-xs uppercase tracking-[0.16em] text-paper"
    >
      Create a free brief
    </a>
  );
}
