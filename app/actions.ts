"use server";

import { approveBrief, createBrief, updateBrief } from "@/lib/briefs";
import { isProFromCookie } from "@/lib/entitlements";
import { briefSchema, type BriefFormValues } from "@/lib/schema";

export type ActionResult =
  | { ok: true; slug: string; editToken: string }
  | { ok: false; error: string };

function parse(
  input: unknown,
): { ok: true; data: BriefFormValues } | { ok: false; error: string } {
  const parsed = briefSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue?.message ?? "Check the form and try again." };
  }
  return { ok: true, data: parsed.data };
}

export async function createBriefAction(input: unknown): Promise<ActionResult> {
  const parsed = parse(input);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const cookiePro = await isProFromCookie();
  const devPro =
    process.env.NODE_ENV === "development" && parsed.data.devPro === true;
  const watermarked = !(cookiePro || devPro);

  const brief = await createBrief(
    {
      projectName: parsed.data.projectName,
      clientName: parsed.data.clientName,
      studioName: parsed.data.studioName,
      logoUrl: parsed.data.logoUrl,
      deliverables: parsed.data.deliverables,
      notIncluded: parsed.data.notIncluded,
      price: parsed.data.price,
      timeline: parsed.data.timeline,
      notes: parsed.data.notes,
    },
    watermarked,
  );

  return { ok: true, slug: brief.slug, editToken: brief.editToken };
}

export async function updateBriefAction(token: string, input: unknown) {
  const parsed = parse(input);
  if (!parsed.ok) return { ok: false as const, error: parsed.error };

  const result = await updateBrief(token, {
    projectName: parsed.data.projectName,
    clientName: parsed.data.clientName,
    studioName: parsed.data.studioName,
    logoUrl: parsed.data.logoUrl,
    deliverables: parsed.data.deliverables,
    notIncluded: parsed.data.notIncluded,
    price: parsed.data.price,
    timeline: parsed.data.timeline,
    notes: parsed.data.notes,
  });

  if ("error" in result) {
    if (result.error === "locked") {
      return {
        ok: false as const,
        error: "This brief was approved. Edits are locked.",
      };
    }
    return { ok: false as const, error: "Brief not found." };
  }
  return { ok: true as const };
}

export async function approveBriefAction(slug: string, userAgent: string | null) {
  const result = await approveBrief(slug, userAgent?.slice(0, 300) ?? null);
  if ("error" in result) return { ok: false as const, error: "Brief not found." };
  return { ok: true as const, approvedAt: result.brief?.approvedAt ?? null };
}
