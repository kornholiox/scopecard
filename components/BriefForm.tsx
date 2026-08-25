"use client";

import { useState } from "react";
import { ListEditor } from "@/components/ListEditor";
import { FREE_COUNT_KEY, PRO_FLAG_KEY } from "@/lib/constants";
import type { BriefInput } from "@/lib/types";

export function BriefForm({
  initial,
  submitLabel,
  locked,
  onSubmit,
}: {
  initial?: Partial<BriefInput>;
  submitLabel: string;
  locked?: boolean;
  onSubmit: (values: BriefInput & { devPro?: boolean }) => Promise<string | null>;
}) {
  const [projectName, setProjectName] = useState(initial?.projectName ?? "");
  const [clientName, setClientName] = useState(initial?.clientName ?? "");
  const [studioName, setStudioName] = useState(initial?.studioName ?? "");
  const [logoUrl, setLogoUrl] = useState(initial?.logoUrl ?? "");
  const [deliverables, setDeliverables] = useState(
    initial?.deliverables?.length ? initial.deliverables : [""],
  );
  const [notIncluded, setNotIncluded] = useState(
    initial?.notIncluded?.length ? initial.notIncluded : [""],
  );
  const [price, setPrice] = useState(initial?.price ?? "");
  const [timeline, setTimeline] = useState(initial?.timeline ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (locked) return;
    setPending(true);
    setError(null);
    const devPro =
      process.env.NODE_ENV === "development" &&
      window.localStorage.getItem(PRO_FLAG_KEY) === "1";
    const message = await onSubmit({
      projectName,
      clientName,
      studioName,
      logoUrl: logoUrl.trim() || null,
      deliverables: deliverables.map((item) => item.trim()).filter(Boolean),
      notIncluded: notIncluded.map((item) => item.trim()).filter(Boolean),
      price,
      timeline,
      notes: notes.trim() || null,
      devPro,
    });
    if (message) {
      setError(message);
      setPending(false);
      return;
    }
    if (!initial && !devPro && window.localStorage.getItem(PRO_FLAG_KEY) !== "1") {
      window.localStorage.setItem(FREE_COUNT_KEY, "1");
    }
  }

  const field = "mt-1 w-full border border-rule bg-card px-3 py-2 text-sm text-ink";
  const label = "text-[0.7rem] uppercase tracking-[0.18em] text-muted";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Project name</span>
          <input
            required
            disabled={locked}
            value={projectName}
            onChange={(event) => setProjectName(event.target.value)}
            className={field}
          />
        </label>
        <label className="block">
          <span className={label}>Client name</span>
          <input
            required
            disabled={locked}
            value={clientName}
            onChange={(event) => setClientName(event.target.value)}
            className={field}
          />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Your name / studio</span>
          <input
            required
            disabled={locked}
            value={studioName}
            onChange={(event) => setStudioName(event.target.value)}
            className={field}
          />
        </label>
        <label className="block">
          <span className={label}>Logo URL (optional)</span>
          <input
            disabled={locked}
            value={logoUrl}
            onChange={(event) => setLogoUrl(event.target.value)}
            placeholder="https://"
            className={field}
          />
        </label>
      </div>

      <ListEditor
        label="Deliverables"
        hint="What is in scope. One item per line."
        values={deliverables}
        onChange={setDeliverables}
        placeholder="Homepage and four inner pages"
      />
      <ListEditor
        label="Not included"
        hint="The extra work you will not eat."
        values={notIncluded}
        onChange={setNotIncluded}
        placeholder="Photography, extra revision rounds"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Price</span>
          <input
            required
            disabled={locked}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="$4,800 or 12 hours"
            className={field}
          />
        </label>
        <label className="block">
          <span className={label}>Timeline</span>
          <input
            required
            disabled={locked}
            value={timeline}
            onChange={(event) => setTimeline(event.target.value)}
            placeholder="Three weeks from approval"
            className={field}
          />
        </label>
      </div>

      <label className="block">
        <span className={label}>Notes (optional)</span>
        <textarea
          disabled={locked}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={4}
          className={field}
        />
      </label>

      {error ? <p className="text-sm text-seal">{error}</p> : null}

      {locked ? (
        <p className="text-sm text-muted">Approved briefs cannot be edited.</p>
      ) : (
        <button
          type="submit"
          disabled={pending}
          className="bg-ink px-5 py-3 text-xs uppercase tracking-[0.16em] text-paper disabled:opacity-60"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
      )}
    </form>
  );
}
