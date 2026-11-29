import { ApplicationError } from "./error-taxonomy.ts";
import type { Pool } from "./connector.ts";

export interface PinnedConnection {
  pool: Pool;
  registry_generation: number;
}

export interface DbSelectionInput {
  database: string;
  registry_generation?: number;
  openPool(database: string): Pool;
}

/**
 * Select a database connection pinned to one registry generation.
 * Rejects a missing (undefined) generation before opening any pool.
 */
export function selectDatabase(input: DbSelectionInput): PinnedConnection {
  if (input.registry_generation === undefined || input.registry_generation === null) {
    throw new ApplicationError(
      "VALIDATION_ERROR",
      "VALIDATION_ERROR: registry_generation is required to pin the connection",
    );
  }
  if (!input.database) {
    throw new ApplicationError(
      "VALIDATION_ERROR",
      "VALIDATION_ERROR: database is required",
    );
  }
  return {
    pool: input.openPool(input.database),
    registry_generation: input.registry_generation,
  };
}