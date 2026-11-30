#!/usr/bin/env node
/**
 * release-await-ci.mjs — Poll GitHub Actions check runs until required checks succeed.
 *
 * Usage:
 *   node release-await-ci.mjs --sha <sha> --repo <owner/name> \
 *     --checks '["verify","commitlint","security"]' --timeout-seconds 2400 --interval-seconds 30
 *
 * Exit codes:
 *   0 — all required checks passed
 *   1 — timeout or failure
 *   2 — invalid args
 */
import { execFileSync } from "node:child_process";

function run(args) {
  try {
    return execFileSync("gh", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch {
    return "";
  }
}

function parseArgs() {
  const args = process.argv.slice(2);
  const result = { sha: "", repo: "", checks: [], timeout: 2400, interval: 30 };
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--sha": {
        result.sha = args[++i];
        break;
      }
      case "--repo": {
        result.repo = args[++i];
        break;
      }
      case "--checks": {
        result.checks = JSON.parse(args[++i]);
        break;
      }
      case "--timeout-seconds": {
        result.timeout = Number.parseInt(args[++i], 10);
        break;
      }
      case "--interval-seconds": {
        result.interval = Number.parseInt(args[++i], 10);
        break;
      }
      default: {
        process.stderr.write(`Unknown arg: ${args[i]}\n`);
        process.exit(2);
      }
    }
  }
  if (!result.sha || !result.repo || result.checks.length === 0) {
    process.stderr.write("Missing required args: --sha --repo --checks\n");
    process.exit(2);
  }
  return result;
}

function evaluateChecks(required, byName) {
  let allPassed = true;
  let anyPending = false;
  for (const check of required) {
    const checkRun = byName.get(check);
    if (!checkRun) {
      process.stdout.write(`  ${check}: pending (not started)\n`);
      allPassed = false;
      anyPending = true;
    } else if (checkRun.status !== "completed") {
      process.stdout.write(`  ${check}: ${checkRun.status}\n`);
      allPassed = false;
      anyPending = true;
    } else if (checkRun.conclusion === "success") {
      process.stdout.write(`  ${check}: success\n`);
    } else {
      process.stdout.write(`  ${check}: ${checkRun.conclusion}\n`);
      process.stderr.write(
        `Check ${check} failed with conclusion: ${checkRun.conclusion}\n`,
      );
      process.exit(1);
    }
  }
  return { allPassed, anyPending };
}

function selectBestCheckRuns(runs) {
  const byName = new Map();
  for (const r of runs) {
    const existing = byName.get(r.name);
    if (!existing) {
      byName.set(r.name, r);
    } else if (existing.conclusion === "success") {
      // Never overwrite a successful check run
    } else if (r.conclusion === "success") {
      byName.set(r.name, r);
    } else if (existing.conclusion === "skipped" && r.status !== "completed") {
      // Prefer an active check run over a skipped one from another workflow
      byName.set(r.name, r);
    } else if (r.status === "completed" && r.conclusion !== "skipped") {
      byName.set(r.name, r);
    }
  }
  return byName;
}

async function main() {
  const { sha, repo, checks, timeout, interval } = parseArgs();
  const start = Date.now();
  const required = new Set(checks);

  process.stdout.write(
    `Polling checks for ${sha} on ${repo} (timeout ${timeout}s, interval ${interval}s)\n`,
  );

  while (Date.now() - start < timeout * 1000) {
    const result = await pollOnce(required, interval, repo, sha);
    if (result === "passed") return;
    if (result === "failed") process.exit(1);
  }

  process.stderr.write(`Timeout after ${timeout}s waiting for checks\n`);
  process.exit(1);
}

async function pollOnce(required, interval, repo, sha) {
  const jqExpr =
    ".check_runs[] | {name: .name, conclusion: .conclusion, status: .status}";
  const json = run([
    "api",
    `repos/${repo}/commits/${sha}/check-runs`,
    "--jq",
    jqExpr,
  ]);
  if (!json) {
    process.stdout.write("  No check runs yet, waiting...\n");
    await new Promise((r) => setTimeout(r, interval * 1000));
    return "pending";
  }

  const runs = json
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l));
  const byName = selectBestCheckRuns(runs);

  const { allPassed, anyPending } = evaluateChecks(required, byName);

  if (allPassed) {
    process.stdout.write("All required checks passed.\n");
    return "passed";
  }

  if (!anyPending) return "failed";

  await new Promise((r) => setTimeout(r, interval * 1000));
  return "pending";
}

try {
  await main();
} catch (error) {
  process.stderr.write(`${String(error)}\n`);
  process.exit(1);
}
