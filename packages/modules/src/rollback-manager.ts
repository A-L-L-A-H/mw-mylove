export interface Generation {
  readonly id: string;
  readonly version: string;
}

export interface RegistryPointer {
  readonly activeGenerationId: string;
}

export interface SwitchRequest {
  readonly targetGenerationId: string;
  readonly validate: () => boolean;
}

export interface RollbackResult {
  readonly success: boolean;
  readonly activeGenerationId: string;
  readonly reason: string;
}

export interface RollbackManager {
  readonly current: RegistryPointer;
  readonly history: readonly Generation[];
  registerGeneration(generation: Generation): void;
  switchGeneration(request: SwitchRequest): RollbackResult;
  rollback(): RollbackResult;
}

export function createRollbackManager(
  initial: RegistryPointer,
  generations: readonly Generation[] = [],
): RollbackManager {
  const history: Generation[] = [...generations];
  let pointer: RegistryPointer = { ...initial };

  return {
    get current(): RegistryPointer {
      return { ...pointer };
    },
    get history(): readonly Generation[] {
      return [...history];
    },

    registerGeneration(generation): void {
      history.push(generation);
    },

    switchGeneration(request): RollbackResult {
      const previous = pointer.activeGenerationId;
      const target = history.find((g) => g.id === request.targetGenerationId);
      if (!target) {
        return {
          success: false,
          activeGenerationId: previous,
          reason: "target generation not registered",
        };
      }
      if (!request.validate()) {
        return {
          success: false,
          activeGenerationId: previous,
          reason: "validation failed; previous generation remains active",
        };
      }
      pointer = { activeGenerationId: target.id };
      return {
        success: true,
        activeGenerationId: target.id,
        reason: "switched to target generation",
      };
    },

    rollback(): RollbackResult {
      const activeIdx = history.findIndex(
        (g) => g.id === pointer.activeGenerationId,
      );
      if (activeIdx <= 0) {
        return {
          success: false,
          activeGenerationId: pointer.activeGenerationId,
          reason: "no prior generation to restore",
        };
      }
      const prior = history[activeIdx - 1];
      pointer = { activeGenerationId: prior.id };
      return {
        success: true,
        activeGenerationId: prior.id,
        reason: "restored prior registry pointer",
      };
    },
  };
}
