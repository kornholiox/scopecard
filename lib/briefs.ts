import { readyDb } from "@/lib/db";
import { newEditToken, newId, newSlug } from "@/lib/tokens";
import type { Brief, BriefInput } from "@/lib/types";

type Row = Record<string, unknown>;

function asString(value: unknown) {
  return typeof value === "string" ? value : String(value ?? "");
}

function asNullable(value: unknown) {
  if (value === null || value === undefined) return null;
  const text = String(value);
  return text.length ? text : null;
}

function parseList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function mapBrief(row: Row): Brief {
  return {
    id: asString(row.id),
    slug: asString(row.slug),
    editToken: asString(row.edit_token),
    projectName: asString(row.project_name),
    clientName: asString(row.client_name),
    studioName: asString(row.studio_name),
    logoUrl: asNullable(row.logo_url),
    deliverables: parseList(row.deliverables),
    notIncluded: parseList(row.not_included),
    price: asString(row.price),
    timeline: asString(row.timeline),
    notes: asNullable(row.notes),
    watermarked: Number(row.watermarked) === 1,
    approvedAt: asNullable(row.approved_at),
    approvedUa: asNullable(row.approved_ua),
    createdAt: asString(row.created_at),
    updatedAt: asString(row.updated_at),
  };
}

export async function createBrief(input: BriefInput, watermarked: boolean) {
  const db = await readyDb();
  const now = new Date().toISOString();
  const brief: Brief = {
    id: newId(),
    slug: newSlug(),
    editToken: newEditToken(),
    projectName: input.projectName,
    clientName: input.clientName,
    studioName: input.studioName,
    logoUrl: input.logoUrl || null,
    deliverables: input.deliverables,
    notIncluded: input.notIncluded,
    price: input.price,
    timeline: input.timeline,
    notes: input.notes || null,
    watermarked,
    approvedAt: null,
    approvedUa: null,
    createdAt: now,
    updatedAt: now,
  };

  await db.execute({
    sql: `INSERT INTO briefs (
      id, slug, edit_token, project_name, client_name, studio_name, logo_url,
      deliverables, not_included, price, timeline, notes, watermarked,
      approved_at, approved_ua, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      brief.id,
      brief.slug,
      brief.editToken,
      brief.projectName,
      brief.clientName,
      brief.studioName,
      brief.logoUrl,
      JSON.stringify(brief.deliverables),
      JSON.stringify(brief.notIncluded),
      brief.price,
      brief.timeline,
      brief.notes,
      watermarked ? 1 : 0,
      null,
      null,
      brief.createdAt,
      brief.updatedAt,
    ],
  });

  return brief;
}

export async function getBriefBySlug(slug: string) {
  const db = await readyDb();
  const result = await db.execute({
    sql: "SELECT * FROM briefs WHERE slug = ?",
    args: [slug],
  });
  const row = result.rows[0] as Row | undefined;
  return row ? mapBrief(row) : null;
}

export async function getBriefByEditToken(token: string) {
  const db = await readyDb();
  const result = await db.execute({
    sql: "SELECT * FROM briefs WHERE edit_token = ?",
    args: [token],
  });
  const row = result.rows[0] as Row | undefined;
  return row ? mapBrief(row) : null;
}

export async function updateBrief(token: string, input: BriefInput) {
  const existing = await getBriefByEditToken(token);
  if (!existing) return { error: "not_found" as const };
  if (existing.approvedAt) return { error: "locked" as const, brief: existing };

  const db = await readyDb();
  const now = new Date().toISOString();
  await db.execute({
    sql: `UPDATE briefs SET
      project_name = ?, client_name = ?, studio_name = ?, logo_url = ?,
      deliverables = ?, not_included = ?, price = ?, timeline = ?, notes = ?,
      updated_at = ?
      WHERE edit_token = ? AND approved_at IS NULL`,
    args: [
      input.projectName,
      input.clientName,
      input.studioName,
      input.logoUrl || null,
      JSON.stringify(input.deliverables),
      JSON.stringify(input.notIncluded),
      input.price,
      input.timeline,
      input.notes || null,
      now,
      token,
    ],
  });
  return { brief: await getBriefByEditToken(token) };
}

export async function approveBrief(slug: string, userAgent: string | null) {
  const existing = await getBriefBySlug(slug);
  if (!existing) return { error: "not_found" as const };
  if (existing.approvedAt) return { brief: existing, already: true as const };

  const db = await readyDb();
  const now = new Date().toISOString();
  await db.execute({
    sql: `UPDATE briefs SET approved_at = ?, approved_ua = ?, updated_at = ?
          WHERE slug = ? AND approved_at IS NULL`,
    args: [now, userAgent, now, slug],
  });
  return { brief: await getBriefBySlug(slug), already: false as const };
}

export function toPublic(brief: Brief) {
  return {
    id: brief.id,
    slug: brief.slug,
    projectName: brief.projectName,
    clientName: brief.clientName,
    studioName: brief.studioName,
    logoUrl: brief.logoUrl,
    deliverables: brief.deliverables,
    notIncluded: brief.notIncluded,
    price: brief.price,
    timeline: brief.timeline,
    notes: brief.notes,
    watermarked: brief.watermarked,
    approvedAt: brief.approvedAt,
    approvedUa: brief.approvedUa,
    createdAt: brief.createdAt,
    updatedAt: brief.updatedAt,
  };
}
