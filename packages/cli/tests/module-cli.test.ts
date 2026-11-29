import { describe, expect, test } from "bun:test";
import {
  createModuleCli,
  type ModuleCliExecutor,
  type ModuleCliInvocation,
} from "../src/module-cli.ts";

describe("ModuleCli", () => {
  test("exposes module lifecycle commands", () => {
    const cli = createModuleCli();

    expect(cli.commands).toEqual([
      "list",
      "plan",
      "install",
      "upgrade",
      "uninstall",
      "resume",
      "verify",
    ]);
  });

  test("plan dry-run exits 0", async () => {
    const cli = createModuleCli();

    const result = await cli.run({
      command: "plan",
      moduleId: "sales",
      dryRun: true,
    });

    expect(result.exitCode).toBe(0);
  });

  test("plan dry-run emits target without executor", async () => {
    const cli = createModuleCli();

    const result = await cli.run({
      command: "plan",
      moduleId: "sales",
      dryRun: true,
    });

    expect(result.stdout).toBe("module plan sales dry-run");
  });

  test("delegates lifecycle command to executor", async () => {
    const cli = createModuleCli();
    const invocations: ModuleCliInvocation[] = [];
    const executor: ModuleCliExecutor = {
      async execute(invocation): Promise<number> {
        invocations.push(invocation);
        return 0;
      },
    };

    const result = await cli.run(
      { command: "install", moduleId: "sales" },
      executor,
    );

    expect(result.exitCode).toBe(0);
    expect(invocations).toEqual([{ command: "install", moduleId: "sales" }]);
  });

  test("returns exit code 1 when executor fails", async () => {
    const cli = createModuleCli();
    const executor: ModuleCliExecutor = {
      async execute(): Promise<number> {
        return 2;
      },
    };

    const result = await cli.run(
      { command: "upgrade", moduleId: "sales" },
      executor,
    );

    expect(result.exitCode).toBe(1);
  });

  test("returns exit code 1 without executor", async () => {
    const cli = createModuleCli();

    const result = await cli.run({ command: "verify", moduleId: "sales" });

    expect(result.exitCode).toBe(1);
  });

  test("returns executor failure message", async () => {
    const cli = createModuleCli();
    const executor: ModuleCliExecutor = {
      async execute(): Promise<number> {
        throw new Error("module locked");
      },
    };

    const result = await cli.run(
      { command: "resume", moduleId: "sales" },
      executor,
    );

    expect(result.stdout).toBe("module locked");
  });
});
