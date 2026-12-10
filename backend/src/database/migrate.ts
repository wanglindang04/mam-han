import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { readConfig } from "../config";
import { createPool } from "./pool";

async function migrate() {
  const config = readConfig();
  const pool = createPool(config.MIGRATION_DATABASE_URL || config.DATABASE_URL, 1);
  const directory = join(__dirname, "../../migrations");
  try {
    const files = (await readdir(directory)).filter((name) => /^\d{3}_[a-z_]+\.sql$/.test(name)).sort();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(10482, 1)");
      await client.query(`
        CREATE SCHEMA IF NOT EXISTS mam_han;
        CREATE TABLE IF NOT EXISTS mam_han.schema_migrations (
          name text PRIMARY KEY,
          checksum text NOT NULL,
          applied_at timestamptz NOT NULL DEFAULT now()
        )
      `);
      const { rows } = await client.query<{ name: string; checksum: string }>(
        "SELECT name, checksum FROM mam_han.schema_migrations",
      );
      const applied = new Map(rows.map((row) => [row.name, row.checksum]));
      const pending: string[] = [];
      for (const name of files) {
        const sql = (await readFile(join(directory, name), "utf8")).replace(/\r\n/g, "\n");
        const checksum = createHash("sha256").update(sql).digest("hex");
        if (applied.get(name) === checksum) continue;
        if (applied.has(name)) throw new Error(`Migration checksum changed: ${name}`);
        await client.query(sql);
        await client.query("INSERT INTO mam_han.schema_migrations (name, checksum) VALUES ($1, $2)", [name, checksum]);
        pending.push(name);
      }
      await client.query("COMMIT");
      console.log(pending.length ? `Applied: ${pending.join(", ")}` : "Database is up to date.");
    } finally {
      // A broken migration connection must never return to a pool with an open transaction.
      client.release(true);
    }
  } finally {
    await pool.end();
  }
}

void migrate().catch((error: unknown) => {
  const details = error instanceof Error && "code" in error ? error.code : undefined;
  console.error("Migration failed.", details ?? (error instanceof Error ? error.message : ""));
  process.exitCode = 1;
});
