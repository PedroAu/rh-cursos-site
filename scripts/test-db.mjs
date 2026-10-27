#!/usr/bin/env node

import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";

const cliHome = join(tmpdir(), "site-rh-cursos-supabase-cli");
mkdirSync(cliHome, { recursive: true });

const env = {
  ...process.env,
  HOME: process.env.HOME && process.env.HOME.startsWith("/Users/") ? cliHome : (process.env.HOME ?? cliHome),
};

function run(command, args, extraEnv = {}) {
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    env: { ...env, ...extraEnv },
    stdio: "inherit",
  });

  if (result.status !== 0) {
    const spawnError = result.error instanceof Error ? `; ${result.error.message}` : "";
    throw new Error(
      `Command failed (${result.status ?? 1}): ${command} ${args.join(" ")}${spawnError}`
    );
  }
}

function runOptional(command, args, extraEnv = {}) {
  return spawnSync(command, args, {
    cwd: process.cwd(),
    env: { ...env, ...extraEnv },
    stdio: "inherit",
  });
}

async function runWithRetries(command, args, { attempts = 3, baseDelayMs = 20_000 } = {}) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const result = runOptional(command, args);

    if (result.status === 0 && !result.error) {
      return;
    }

    const spawnError = result.error instanceof Error ? `; ${result.error.message}` : "";
    if (attempt === attempts) {
      throw new Error(
        `Command failed after ${attempts} attempts (${result.status ?? 1}): ${command} ${args.join(" ")}${spawnError}`
      );
    }

    const delayMs = baseDelayMs * attempt;
    console.warn(
      `Command failed (${result.status ?? 1}): ${command} ${args.join(" ")}${spawnError}. ` +
        `Retrying in ${delayMs / 1_000}s (${attempt + 1}/${attempts})...`
    );
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
}

function reserveFreePort(excludedPorts) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : null;
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        if (!port || excludedPorts.has(port)) {
          reserveFreePort(excludedPorts).then(resolve, reject);
          return;
        }
        resolve(port);
      });
    });
  });
}

function replaceTomlNumber(config, section, key, value) {
  const sectionPattern = section.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const keyPattern = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(\\[${sectionPattern}\\][\\s\\S]*?^${keyPattern}\\s*=\\s*)\\d+`, "m");

  if (!pattern.test(config)) {
    throw new Error(`Missing ${section}.${key} in isolated Supabase config`);
  }

  return config.replace(pattern, (_, prefix) => `${prefix}${value}`);
}

const isolatedRoot = mkdtempSync(join(tmpdir(), "site-rh-cursos-db-"));
const isolatedSupabaseDir = join(isolatedRoot, "supabase");
const sourceSupabaseDir = join(process.cwd(), "supabase");
const usedPorts = new Set();
const dbPort = await reserveFreePort(usedPorts);
usedPorts.add(dbPort);
const shadowPort = await reserveFreePort(usedPorts);
usedPorts.add(shadowPort);
const projectId = `rh-cursos-db-${process.pid}-${Date.now()}`;

cpSync(sourceSupabaseDir, isolatedSupabaseDir, { recursive: true });

const isolatedConfigPath = join(isolatedSupabaseDir, "config.toml");
let isolatedConfig = readFileSync(isolatedConfigPath, "utf8");
isolatedConfig = isolatedConfig.replace(/^project_id\s*=\s*"[^"]+"$/m, `project_id = "${projectId}"`);
isolatedConfig = replaceTomlNumber(isolatedConfig, "db", "port", dbPort);
isolatedConfig = replaceTomlNumber(isolatedConfig, "db", "shadow_port", shadowPort);
writeFileSync(isolatedConfigPath, isolatedConfig);

const dbEnv = {
  SUPABASE_DB_URL: `postgresql://postgres:postgres@127.0.0.1:${dbPort}/postgres`,
};
let started = false;

console.log(`Starting isolated Supabase database on port ${dbPort} (${projectId})...`);

try {
  // Mark the stack for cleanup before startup so a partially-created Docker
  // project is also removed when `supabase start` exits with an error.
  started = true;
  await runWithRetries("supabase", [
    "start",
    "-x",
    "edge-runtime,gotrue,imgproxy,kong,logflare,mailpit,postgres-meta,postgrest,realtime,storage-api,studio,supavisor,vector",
    "--workdir",
    isolatedRoot,
  ]);
  run("supabase", ["db", "reset", "--local", "--yes", "--workdir", isolatedRoot]);
  run("supabase", [
    "test",
    "db",
    "--local",
    join(isolatedSupabaseDir, "tests/database"),
    "--workdir",
    isolatedRoot,
  ]);
  run("node", ["scripts/test-db-concurrency.mjs"], dbEnv);
  run("node", ["scripts/test-db-rec105-concurrency.mjs"], dbEnv);
  run("node", ["scripts/test-db-contact-import-concurrency.mjs"], dbEnv);
  run("node", ["scripts/test-db-crm-concurrency.mjs"], dbEnv);
} finally {
  let cleanupSucceeded = true;
  if (started) {
    const stopResult = runOptional("supabase", ["stop", "--no-backup", "--workdir", isolatedRoot]);
    cleanupSucceeded = stopResult.status === 0 && !stopResult.error;
  }
  if (cleanupSucceeded) {
    rmSync(isolatedRoot, { recursive: true, force: true });
  } else {
    console.error(`Supabase cleanup failed; isolated project preserved at ${isolatedRoot}`);
  }
}
