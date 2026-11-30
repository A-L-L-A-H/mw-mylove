export type CapabilityScope = "standard" | "privileged" | "sudo";

export interface RegisteredCommand {
  readonly id: string;
  readonly name: string;
  readonly capability: CapabilityScope;
  readonly allowed: boolean;
}

export interface AuditRow {
  readonly commandId: string;
  readonly commandName: string;
  readonly capability: CapabilityScope;
  readonly actor: string;
  readonly action: "invoked" | "denied";
  readonly at: string;
}

export class AccessReviewError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "AccessReviewError";
    this.code = code;
  }
}

export interface AuditLog {
  readonly rows: readonly AuditRow[];
}

export function createAuditLog(): AuditLog {
  return { rows: [] };
}

export function registerCommand(
  log: AuditLog,
  command: Omit<RegisteredCommand, "allowed">,
): RegisteredCommand {
  if (command.capability === "sudo" && command.allowed) {
    throw new AccessReviewError(
      "UNRESTRICTED_SUDO_FORBIDDEN",
      `unrestricted sudo command cannot be registered: ${command.name}`,
    );
  }
  const registered: RegisteredCommand = { ...command, allowed: command.allowed };
  return registered;
}

export function findUnrestrictedSudo(commands: readonly RegisteredCommand[]): RegisteredCommand[] {
  return commands.filter((command) => command.capability === "sudo" && command.allowed);
}

export function assertNoUnrestrictedSudo(commands: readonly RegisteredCommand[]): void {
  const violations = findUnrestrictedSudo(commands);
  if (violations.length > 0) {
    throw new AccessReviewError(
      "UNRESTRICTED_SUDO_FORBIDDEN",
      `unrestricted sudo registered: ${violations.map((c) => c.name).join(", ")}`,
    );
  }
}

export function auditInvocation(
  log: AuditLog,
  command: RegisteredCommand,
  actor: string,
  at: string,
): AuditRow {
  const row: AuditRow = {
    commandId: command.id,
    commandName: command.name,
    capability: command.capability,
    actor,
    action: command.allowed ? "invoked" : "denied",
    at,
  };
  (log.rows as AuditRow[]).push(row);
  return row;
}

export function listAuditRows(log: AuditLog): readonly AuditRow[] {
  return [...log.rows];
}

export function findPrivilegedAuditRows(log: AuditLog): AuditRow[] {
  return log.rows.filter((row) => row.capability !== "standard");
}
