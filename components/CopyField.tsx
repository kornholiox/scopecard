"use client";

import { useState } from "react";

export function CopyField({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[0.7rem] uppercase tracking-[0.18em] text-muted">
          {label}
        </p>
        {hint ? <p className="text-xs text-muted">{hint}</p> : null}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          readOnly
          value={value}
          className="min-w-0 flex-1 border border-rule bg-card px-3 py-2 text-sm text-ink"
        />
        <button
          type="button"
          onClick={copy}
          className="shrink-0 border border-ink bg-ink px-3 py-2 text-xs uppercase tracking-[0.14em] text-paper"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
