import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const repoRoot = process.cwd();

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new Error(`${label} deve ser um objeto`);
  }

  return value;
}

function asSteps(value: unknown, label: string): Array<Record<string, unknown>> {
  if (!Array.isArray(value)) {
    throw new Error(`${label} deve ser uma lista`);
  }

  return value.map((step, index) => asRecord(step, `${label}[${index}]`));
}

function readWorkflow(name: string): Record<string, unknown> {
  const source = readFileSync(resolve(repoRoot, ".github/workflows", name), "utf8");
  return asRecord(parse(source), `workflow ${name}`);
}

function readJob(workflow: Record<string, unknown>, name: string): Record<string, unknown> {
  const jobs = asRecord(workflow.jobs, "jobs");
  return asRecord(jobs[name], `job ${name}`);
}

function jobRuns(job: Record<string, unknown>): string[] {
  return asSteps(job.steps, "job.steps")
    .map((step) => step.run)
    .filter((run): run is string => typeof run === "string");
}

function findStep(job: Record<string, unknown>, name: string): Record<string, unknown> {
  const step = asSteps(job.steps, "job.steps").find((candidate) => candidate.name === name);
  if (!step) throw new Error(`step ausente: ${name}`);
  return step;
}

describe("ECC F10/F11 operational CI gates", () => {
  const ci = readWorkflow("ci.yml");
  const production = readWorkflow("production-pipeline.yml");
  const release = readWorkflow("release.yml");

  it("runs both AWS package verifiers as unconditional blocking jobs", () => {
    const imap = readJob(ci, "aws-imap-collector");
    const sales = readJob(ci, "aws-sales-reactivation");

    expect(imap.if).toBeUndefined();
    expect(sales.if).toBeUndefined();
    expect(imap["continue-on-error"]).toBeUndefined();
    expect(sales["continue-on-error"]).toBeUndefined();

    expect(jobRuns(imap)).toContain("npm ci --prefix infrastructure/email-imap-collector");
    expect(jobRuns(imap)).toContain("npm run verify:imap-collector");
    expect(jobRuns(sales)).toContain(
      "npm ci --prefix infrastructure/sales-reactivation-orchestrator",
    );
    expect(jobRuns(sales)).toContain("npm run verify:sales-reactivation");
  });

  it("validates both templates locally with SAM and cfn-lint without credentials", () => {
    const templates = readJob(ci, "aws-template-validation");
    const commands = jobRuns(templates).join("\n");

    expect(templates.if).toBeUndefined();
    expect(templates["continue-on-error"]).toBeUndefined();
    expect(commands).toContain("cfn-lint==1.57.1");

    for (const template of [
      "infrastructure/email-imap-collector/template.yaml",
      "infrastructure/sales-reactivation-orchestrator/template.yaml",
    ]) {
      expect(commands).toContain(`sam validate --lint --template-file ${template}`);
      expect(commands).toContain(`cfn-lint ${template}`);
    }

    expect(JSON.stringify(templates)).not.toMatch(/AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY/);
  });

  it("keeps all AWS gates inside the reusable CI that blocks production", () => {
    const productionCi = readJob(production, "ci");
    const workflowTriggers = asRecord(ci.on, "ci.on");

    expect(workflowTriggers.workflow_call).toBeDefined();
    expect(productionCi.uses).toBe("./.github/workflows/ci.yml");
    expect(JSON.stringify(ci)).not.toContain("continue-on-error");
  });

  it("blocks tag releases on the same reusable CI and read-only production smoke", () => {
    const releaseCi = readJob(release, "ci");
    const releaseJob = readJob(release, "release");

    expect(releaseCi.uses).toBe("./.github/workflows/ci.yml");
    expect(asRecord(releaseCi.with, "release.ci.with").production_safe_smoke).toBe(true);
    expect(releaseJob.needs).toBe("ci");
  });

  it("tolerates other branches' migrations only on the shared E2E database", () => {
    const sync = findStep(readJob(ci, "e2e-integration"), "Synchronize isolated database migrations");
    const commands = String(sync.run)
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.startsWith("supabase ") || line.startsWith("git "));

    expect(commands).toEqual([
      'supabase link --project-ref "$E2E_SUPABASE_PROJECT_REF"',
      "supabase migration fetch --linked --yes",
      "git checkout -- supabase/migrations",
      "supabase db push --linked --yes",
    ]);
    expect(JSON.stringify(readWorkflow("apply-migrations.yml"))).not.toContain("migration fetch");
  });

  it("uploads the fail-closed JSON report from public and production a11y lanes", () => {
    for (const jobName of ["e2e-public", "e2e-production-smoke"]) {
      const job = readJob(ci, jobName);
      const upload = findStep(job, "Preserve consolidated accessibility report");
      const withOptions = asRecord(upload.with, `${jobName}.upload.with`);

      expect(upload.if).toBe("${{ always() }}");
      expect(upload.uses).toMatch(/^actions\/upload-artifact@[a-f0-9]{40}$/);
      expect(withOptions.path).toBe("test-results/**/a11y-violation-report.json");
      expect(withOptions["if-no-files-found"]).toBe("error");
    }
  });
});
