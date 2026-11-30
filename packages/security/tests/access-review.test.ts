import { describe, expect, it } from "bun:test";
import {
  AccessReviewError,
  assertNoUnrestrictedSudo,
  auditInvocation,
  createAuditLog,
  findPrivilegedAuditRows,
  findUnrestrictedSudo,
  listAuditRows,
  registerCommand,
} from "../src/access-review";

describe("access review suite", () => {
  it("registers a standard command without audit rows", () => {
    const log = createAuditLog();
    const command = registerCommand(log, {
      id: "cmd-1",
      name: "read-status",
      capability: "standard",
      allowed: true,
    });
    expect(command.allowed).toBe(true);
    expect(listAuditRows(log)).toHaveLength(0);
  });

  it("rejects unrestricted sudo registration", () => {
    const log = createAuditLog();
    expect(() =>
      registerCommand(log, {
        id: "cmd-2",
        name: "sudo-everything",
        capability: "sudo",
        allowed: true,
      }),
    ).toThrow(AccessReviewError);
  });

  it("allows restricted sudo registration", () => {
    const log = createAuditLog();
    const command = registerCommand(log, {
      id: "cmd-3",
      name: "sudo-approved",
      capability: "sudo",
      allowed: false,
    });
    expect(command.allowed).toBe(false);
  });

  it("detects unrestricted sudo among registered commands", () => {
    const log = createAuditLog();
    const commands = [
      registerCommand(log, {
        id: "a",
        name: "list",
        capability: "standard",
        allowed: true,
      }),
      registerCommand(log, {
        id: "b",
        name: "sudo-b",
        capability: "sudo",
        allowed: false,
      }),
    ];
    expect(findUnrestrictedSudo(commands)).toHaveLength(0);
    expect(() => assertNoUnrestrictedSudo(commands)).not.toThrow();
  });

  it("asserts on unrestricted sudo present in command set", () => {
    const commands = [
      {
        id: "c",
        name: "sudo-root",
        capability: "sudo" as const,
        allowed: true,
      },
    ];
    expect(findUnrestrictedSudo(commands)).toHaveLength(1);
    expect(() => assertNoUnrestrictedSudo(commands)).toThrow(
      "unrestricted sudo registered: sudo-root",
    );
  });

  it("emits an audit row for privileged capability invocation", () => {
    const log = createAuditLog();
    const command = registerCommand(log, {
      id: "cmd-4",
      name: "rotate-keys",
      capability: "privileged",
      allowed: true,
    });
    const row = auditInvocation(
      log,
      command,
      "operator-1",
      "2026-11-30T00:00:00.000Z",
    );
    expect(row.capability).toBe("privileged");
    expect(row.action).toBe("invoked");
    expect(row.actor).toBe("operator-1");
    expect(listAuditRows(log)).toHaveLength(1);
  });

  it("emits a denied audit row for blocked privileged capability", () => {
    const log = createAuditLog();
    const command = registerCommand(log, {
      id: "cmd-5",
      name: "export-secrets",
      capability: "privileged",
      allowed: false,
    });
    const row = auditInvocation(
      log,
      command,
      "guest",
      "2026-11-30T00:01:00.000Z",
    );
    expect(row.action).toBe("denied");
  });

  it("lists only non-standard audit rows as privileged", () => {
    const log = createAuditLog();
    const standard = registerCommand(log, {
      id: "cmd-6",
      name: "ping",
      capability: "standard",
      allowed: true,
    });
    const privileged = registerCommand(log, {
      id: "cmd-7",
      name: "sudo-restricted",
      capability: "sudo",
      allowed: false,
    });
    auditInvocation(log, standard, "operator-2", "2026-11-30T00:02:00.000Z");
    auditInvocation(log, privileged, "operator-2", "2026-11-30T00:03:00.000Z");
    const privilegedRows = findPrivilegedAuditRows(log);
    expect(privilegedRows).toHaveLength(1);
    expect(privilegedRows[0].commandName).toBe("sudo-restricted");
  });
});
