import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { config } from "dotenv";

function resolveSqlitePath(databaseUrl: string): string | null {
  if (!databaseUrl.startsWith("file:")) return null;
  const relativePath = databaseUrl.slice("file:".length).trim();
  if (!relativePath) return null;
  return path.resolve(process.cwd(), relativePath);
}

function removeSqliteArtifacts(dbAbsolutePath: string) {
  const candidates = [
    dbAbsolutePath,
    `${dbAbsolutePath}-journal`,
    `${dbAbsolutePath}-wal`,
    `${dbAbsolutePath}-shm`,
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      fs.rmSync(candidate, { force: true });
    }
  }
}

export default async function globalSetup() {
  config({ path: path.resolve(process.cwd(), ".env.test"), override: true });

  const databaseUrl = process.env.DATABASE_URL ?? "file:./test.db";
  process.env.DATABASE_URL = databaseUrl;

  const dbPath = resolveSqlitePath(databaseUrl);
  if (dbPath) {
    removeSqliteArtifacts(dbPath);
  }

  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: process.env,
  });

  execSync("npx prisma db seed", {
    stdio: "inherit",
    env: process.env,
  });

  return async () => {
    if (dbPath) {
      removeSqliteArtifacts(dbPath);
    }
  };
}
