import fs from "node:fs";
import path from "node:path";
import { config } from "dotenv";

config({ path: path.resolve(process.cwd(), ".env.test"), override: true });

const databaseUrl = process.env.DATABASE_URL ?? "file:./test.db";
if (!databaseUrl.startsWith("file:")) {
  process.exit(0);
}

const dbPath = path.resolve(process.cwd(), databaseUrl.slice("file:".length));
for (const candidate of [dbPath, `${dbPath}-journal`, `${dbPath}-wal`, `${dbPath}-shm`]) {
  if (fs.existsSync(candidate)) {
    fs.rmSync(candidate, { force: true });
  }
}
