"use client";

import { useRouter } from "next/navigation";
import { updateBriefAction } from "@/app/actions";
import { BriefForm } from "@/components/BriefForm";
import { CreatedLinks } from "@/components/CreatedLinks";
import { UnlockControls } from "@/components/UnlockControls";
import { formatConfirmedAt } from "@/lib/format";
import type { Brief, BriefInput } from "@/lib/types";

export function EditClient({
  brief,
  created,
}: {
  brief: Brief;
  created: boolean;
}) {
  const router = useRouter();

  async function onSubmit(values: BriefInput & { devPro?: boolean }) {
    const result = await updateBriefAction(brief.editToken, values);
    if (!result.ok) return result.error;
    router.refresh();
    return null;
  }

  return (
    <div className="space-y-8">
      {created ? (
        <CreatedLinks slug={brief.slug} editToken={brief.editToken} />
      ) : (
        <CreatedLinks slug={brief.slug} editToken={brief.editToken} />
      )}

      <div className="border border-rule bg-card p-5 sm:p-6">
        <p className="text-[0.7rem] uppercase tracking-[0.18em] text-muted">
          Status
        </p>
        {brief.approvedAt ? (
          <div className="mt-2">
            <p className="font-serif text-2xl">Approved</p>
            <p className="mt-1 text-sm text-muted">
              {formatConfirmedAt(brief.approvedAt)}
            </p>
            {brief.approvedUa ? (
              <p className="mt-2 break-all text-xs text-muted">
                {brief.approvedUa}
              </p>
            ) : null}
            <p className="mt-3 text-sm text-muted">Edits are locked.</p>
          </div>
        ) : (
          <p className="mt-2 font-serif text-2xl">Awaiting approval</p>
        )}
        {brief.watermarked ? (
          <div className="mt-5 border-t border-rule pt-5">
            <p className="mb-3 text-sm text-muted">
              This brief is watermarked. Unlock Pro to drop the mark on new
              briefs.
            </p>
            <UnlockControls />
          </div>
        ) : null}
        <p className="mt-5">
          <a
            href={`/b/${brief.slug}/pdf`}
            className="text-sm underline decoration-rule underline-offset-4 hover:decoration-ink"
          >
            Download PDF
          </a>
        </p>
      </div>

      <div className="border border-rule bg-card p-5 sm:p-8">
        <h1 className="font-serif text-3xl tracking-tight">Edit brief</h1>
        <div className="mt-6">
          <BriefForm
            initial={brief}
            locked={Boolean(brief.approvedAt)}
            submitLabel="Save changes"
            onSubmit={onSubmit}
          />
        </div>
      </div>
    </div>
  );
}
