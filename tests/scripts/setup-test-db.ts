import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { config } from "dotenv";

config({ path: path.resolve(process.cwd(), ".env.test"), override: true });

const databaseUrl = process.env.DATABASE_URL ?? "file:./test.db";
if (databaseUrl.startsWith("file:")) {
  const dbPath = path.resolve(process.cwd(), databaseUrl.slice("file:".length));
  for (const candidate of [dbPath, `${dbPath}-journal`, `${dbPath}-wal`, `${dbPath}-shm`]) {
    if (fs.existsSync(candidate)) {
      fs.rmSync(candidate, { force: true });
    }
  }
}

execSync("npx prisma migrate deploy", {
  stdio: "inherit",
  env: process.env,
});

execSync("npx prisma db seed", {
  stdio: "inherit",
  env: process.env,
});
