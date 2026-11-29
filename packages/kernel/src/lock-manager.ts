import { ApplicationError } from "./error-taxonomy.ts";

export interface LockManager {
  acquire(database: string): void;
  release(database: string): void;
}

export function createLockManager(): LockManager {
  const held = new Set<string>();

  return {
    acquire(database: string) {
      if (!database) {
        throw new ApplicationError(
          "VALIDATION_ERROR",
          "VALIDATION_ERROR: database is required",
        );
      }
      if (held.has(database)) {
        throw new ApplicationError(
          "LOCK_CONFLICT",
          `LOCK_CONFLICT: database ${database} already locked`,
        );
      }
      held.add(database);
    },
    release(database: string) {
      if (!database) {
        throw new ApplicationError(
          "VALIDATION_ERROR",
          "VALIDATION_ERROR: database is required",
        );
      }
      held.delete(database);
    },
  };
}
