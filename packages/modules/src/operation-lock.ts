export const MODULE_OP_BUSY = "MODULE_OP_BUSY";

export interface AcquireRequest {
  readonly databaseId: string;
  readonly operation: string;
  readonly owner: string;
  readonly timeoutMs?: number;
}

export interface AcquireResult {
  readonly acquired: boolean;
  readonly errorCode?: typeof MODULE_OP_BUSY;
  readonly lockOwner?: string;
}

interface LockEntry {
  readonly owner: string;
  readonly operation: string;
  readonly expiresAt: number;
}

export interface OperationLockManager {
  acquire(request: AcquireRequest): AcquireResult;
  release(databaseId: string, owner: string): boolean;
  holder(databaseId: string): { owner: string; operation: string } | null;
}

export function createOperationLockManager(
  now: () => number = () => Date.now(),
): OperationLockManager {
  const locks = new Map<string, LockEntry>();

  return {
    acquire(request): AcquireResult {
      const existing = locks.get(request.databaseId);
      const currentTime = now();
      if (existing && existing.expiresAt > currentTime) {
        return {
          acquired: false,
          errorCode: MODULE_OP_BUSY,
          lockOwner: existing.owner,
        };
      }
      locks.set(request.databaseId, {
        owner: request.owner,
        operation: request.operation,
        expiresAt: currentTime + (request.timeoutMs ?? 30_000),
      });
      return { acquired: true };
    },

    release(databaseId, owner): boolean {
      const existing = locks.get(databaseId);
      if (!existing || existing.owner !== owner) return false;
      locks.delete(databaseId);
      return true;
    },

    holder(databaseId) {
      const existing = locks.get(databaseId);
      if (!existing || existing.expiresAt <= now()) return null;
      return { owner: existing.owner, operation: existing.operation };
    },
  };
}
