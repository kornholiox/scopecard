import { createClient, type Client } from "@libsql/client/node";
import fs from "node:fs";
import path from "node:path";
import { EXAMPLE_BRIEF, EXAMPLE_INPUT, EXAMPLE_SLUG } from "@/lib/example";

type GlobalDb = typeof globalThis & { __scopecardDb?: Client };

function databaseUrl() {
  return (
    process.env.LIBSQL_URL ||
    process.env.TURSO_DATABASE_URL ||
    `file:${path.join(process.cwd(), "data", "scopecard.db")}`
  );
}

function authToken() {
  return process.env.LIBSQL_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN;
}

function ensureLocalDir(url: string) {
  if (!url.startsWith("file:")) return;
  const filePath = url.slice("file:".length);
  const dir = path.dirname(path.resolve(filePath));
  fs.mkdirSync(dir, { recursive: true });
}

export function getDb() {
  const g = globalThis as GlobalDb;
  if (!g.__scopecardDb) {
    const url = databaseUrl();
    ensureLocalDir(url);
    const token = authToken();
    g.__scopecardDb = createClient({
      url,
      ...(token ? { authToken: token } : {}),
    });
  }
  return g.__scopecardDb;
}

let schemaReady: Promise<void> | null = null;

export async function readyDb() {
  if (!schemaReady) schemaReady = migrate();
  await schemaReady;
  return getDb();
}

async function migrate() {
  const db = getDb();
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS briefs (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      edit_token TEXT NOT NULL UNIQUE,
      project_name TEXT NOT NULL,
      client_name TEXT NOT NULL,
      studio_name TEXT NOT NULL,
      logo_url TEXT,
      deliverables TEXT NOT NULL,
      not_included TEXT NOT NULL,
      price TEXT NOT NULL,
      timeline TEXT NOT NULL,
      notes TEXT,
      watermarked INTEGER NOT NULL DEFAULT 1,
      approved_at TEXT,
      approved_ua TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS purchases (
      id TEXT PRIMARY KEY,
      checkout_id TEXT UNIQUE,
      order_id TEXT UNIQUE,
      customer_id TEXT,
      email TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS briefs_slug_idx ON briefs(slug);
    CREATE INDEX IF NOT EXISTS briefs_edit_token_idx ON briefs(edit_token);
  `);

  const existing = await db.execute({
    sql: "SELECT slug FROM briefs WHERE slug = ?",
    args: [EXAMPLE_SLUG],
  });
  if (existing.rows.length === 0) {
    await db.execute({
      sql: `INSERT INTO briefs (
        id, slug, edit_token, project_name, client_name, studio_name, logo_url,
        deliverables, not_included, price, timeline, notes, watermarked,
        approved_at, approved_ua, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        EXAMPLE_BRIEF.id,
        EXAMPLE_SLUG,
        EXAMPLE_BRIEF.editToken,
        EXAMPLE_INPUT.projectName,
        EXAMPLE_INPUT.clientName,
        EXAMPLE_INPUT.studioName,
        null,
        JSON.stringify(EXAMPLE_INPUT.deliverables),
        JSON.stringify(EXAMPLE_INPUT.notIncluded),
        EXAMPLE_INPUT.price,
        EXAMPLE_INPUT.timeline,
        EXAMPLE_INPUT.notes ?? null,
        0,
        null,
        null,
        EXAMPLE_BRIEF.createdAt,
        EXAMPLE_BRIEF.updatedAt,
      ],
    });
  }
}
