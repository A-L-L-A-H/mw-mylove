export const MODULE_CLI_COMMANDS = [
  "list",
  "plan",
  "install",
  "upgrade",
  "uninstall",
  "resume",
  "verify",
] as const;

export type ModuleCliCommand = (typeof MODULE_CLI_COMMANDS)[number];

export interface ModuleCliRequest {
  readonly command: ModuleCliCommand;
  readonly moduleId?: string;
  readonly dryRun?: boolean;
}

export interface ModuleCliInvocation {
  readonly command: ModuleCliCommand;
  readonly moduleId?: string;
}

export interface ModuleCliExecutor {
  execute(invocation: ModuleCliInvocation): Promise<number>;
}

export interface ModuleCliResult {
  readonly command: ModuleCliCommand;
  readonly exitCode: 0 | 1;
  readonly stdout: string;
}

export interface ModuleCli {
  readonly commands: readonly ModuleCliCommand[];
  run(
    request: ModuleCliRequest,
    executor?: ModuleCliExecutor,
  ): Promise<ModuleCliResult>;
}

export function createModuleCli(): ModuleCli {
  return {
    commands: MODULE_CLI_COMMANDS,
    async run(request, executor): Promise<ModuleCliResult> {
      const target = request.moduleId ?? "";

      if (request.dryRun) {
        return {
          command: request.command,
          exitCode: 0,
          stdout: `module ${request.command} ${target} dry-run`.trim(),
        };
      }

      if (!executor) {
        return {
          command: request.command,
          exitCode: 1,
          stdout: "module cli executor required",
        };
      }

      try {
        const executionCode = await executor.execute({
          command: request.command,
          moduleId: request.moduleId,
        });
        return {
          command: request.command,
          exitCode: executionCode === 0 ? 0 : 1,
          stdout: `module ${request.command} ${target}`.trim(),
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return { command: request.command, exitCode: 1, stdout: message };
      }
    },
  };
}
