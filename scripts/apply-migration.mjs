import { readFile } from "node:fs/promises";
import pg from "pg";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const paths = args.filter((arg) => arg !== "--dry-run");
if (paths.length !== 1 || paths[0].startsWith("--")) {
  throw new Error("Usage: npm run db:apply -- <migration.sql> [--dry-run]");
}
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
const sql = await readFile(paths[0], "utf8");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  await client.query("BEGIN");
  await client.query("SET LOCAL lock_timeout = '5s'");
  await client.query(sql);
  await client.query(dryRun ? "ROLLBACK" : "COMMIT");
  console.log(dryRun ? "Dry run succeeded; changes rolled back." : "Migration applied.");
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  throw error;
} finally {
  await client.end();
}
