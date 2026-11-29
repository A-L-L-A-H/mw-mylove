export interface RelatedFieldConfig {
  readonly path: string;
  readonly readonly?: boolean;
  readonly stored?: boolean;
  readonly inverse?: (
    value: unknown,
    sourceRecord: Record<string, unknown>,
  ) => void;
}

export interface RelatedFieldDefinition {
  readonly name: string;
  readonly config: RelatedFieldConfig;
}

export function parseRelatedPath(path: string): readonly string[] {
  return path.split(".").filter(Boolean);
}

export function resolveRelatedPath(
  record: Record<string, unknown>,
  path: readonly string[],
): unknown {
  let current: unknown = record;
  for (const segment of path) {
    if (current === null || current === undefined) {
      return undefined;
    }
    if (typeof current !== "object" || Array.isArray(current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

export function getRelatedValue(
  record: Record<string, unknown>,
  config: RelatedFieldConfig,
): unknown {
  const path = parseRelatedPath(config.path);
  return resolveRelatedPath(record, path);
}

export function setRelatedValue(
  sourceRecord: Record<string, unknown>,
  config: RelatedFieldConfig,
  value: unknown,
  targetRecord: Record<string, unknown>,
): boolean {
  if (config.readonly) {
    return false;
  }

  const path = parseRelatedPath(config.path);
  if (path.length === 0) {
    return false;
  }

  let current: Record<string, unknown> = targetRecord;

  // If path has only one segment, set directly on targetRecord
  if (path.length === 1) {
    current[path[0]] = value;
    if (config.inverse) {
      config.inverse(value, sourceRecord);
    }
    return true;
  }

  // For nested paths, traverse/create intermediate objects
  for (let i = 0; i < path.length - 1; i++) {
    const segment = path[i];
    if (
      !(segment in current) ||
      current[segment] === null ||
      current[segment] === undefined
    ) {
      current[segment] = {};
    }
    const next = current[segment];
    if (typeof next !== "object" || Array.isArray(next)) {
      return false;
    }
    current = next as Record<string, unknown>;
  }

  const lastSegment = path.at(-1);
  current[lastSegment] = value;

  if (config.inverse) {
    config.inverse(value, sourceRecord);
  }

  return true;
}

export function buildRelatedFieldsDefinitions(
  fields: Record<string, { related?: RelatedFieldConfig }>,
): readonly RelatedFieldDefinition[] {
  const definitions: RelatedFieldDefinition[] = [];
  for (const [name, def] of Object.entries(fields)) {
    if (def.related) {
      definitions.push({ name, config: def.related });
    }
  }
  return definitions;
}

export function computeStoredRelatedFields(
  sourceRecord: Record<string, unknown>,
  relatedFields: readonly RelatedFieldDefinition[],
  targetRecords: Map<string, Record<string, unknown>>,
): Map<string, Record<string, unknown>> {
  const updates = new Map<string, Record<string, unknown>>();

  for (const { name, config } of relatedFields) {
    if (!config.stored) continue;

    const value = sourceRecord[name];
    if (value === undefined) continue;

    const path = parseRelatedPath(config.path);
    if (path.length < 2) continue;

    const targetModel = path[0];
    const targetRecord = targetRecords.get(targetModel);
    if (!targetRecord) continue;

    // Create config with path relative to target model
    const relativePath = path.slice(1).join(".");
    const relativeConfig: RelatedFieldConfig = {
      ...config,
      path: relativePath,
    };

    const success = setRelatedValue(
      sourceRecord,
      relativeConfig,
      value,
      targetRecord,
    );
    if (success) {
      updates.set(targetModel, { ...targetRecord });
    }
  }

  return updates;
}
