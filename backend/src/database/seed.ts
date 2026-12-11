import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseService } from "./database.service";

async function seed() {
  const seeds = await Promise.all(["demo-v1.sql", "trial-v1.sql", "hsk1-v1.sql"].map((file) =>
    readFile(join(__dirname, "../../seed", file), "utf8"),
  ));
  const db = new DatabaseService();
  try {
    await db.transaction(async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(10482, 1)");
      for (const sql of seeds) await client.query(sql);
    });
    console.log("Demo, trial and HSK 1 seeds are present.");
  } finally {
    await db.onApplicationShutdown();
  }
}

void seed().catch((error: unknown) => {
  console.error("Seed failed.", error instanceof Error && "code" in error ? error.code : "");
  process.exitCode = 1;
});
