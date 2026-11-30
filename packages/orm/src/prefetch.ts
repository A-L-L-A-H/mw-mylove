import type { Recordset } from "./recordset.ts";

export interface PrefetchConfig {
  readonly fields: readonly string[];
  readonly batchSize?: number;
}

export interface PrefetchResult {
  readonly queryCount: number;
  readonly prefetchedFields: readonly string[];
  readonly recordCount: number;
}

export interface PrefetchableRecordset {
  prefetch(config: PrefetchConfig): Promise<PrefetchResult>;
  prefetchRelated(
    field: string,
    config: PrefetchConfig,
  ): Promise<PrefetchResult>;
}

export function createPrefetchPlan(
  recordset: Recordset<unknown>,
  config: PrefetchConfig,
): PrefetchResult {
  const records = recordset.toArray();
  const fieldsToFetch = config.fields.filter(
    (f) => !records.every((r) => f in r),
  );

  if (fieldsToFetch.length === 0) {
    return {
      queryCount: 0,
      prefetchedFields: [],
      recordCount: records.length,
    };
  }

  return {
    queryCount: 1,
    prefetchedFields: fieldsToFetch,
    recordCount: records.length,
  };
}

export function createRelatedPrefetchPlan(
  recordset: Recordset<unknown>,
  field: string,
  config: PrefetchConfig,
): PrefetchResult {
  const records = recordset.toArray();
  const relatedRecords: unknown[] = [];

  for (const record of records) {
    const related = (record as Record<string, unknown>)[field];
    if (related && Array.isArray(related)) {
      relatedRecords.push(...related);
    } else if (related) {
      relatedRecords.push(related);
    }
  }

  const fieldsToFetch = config.fields.filter(
    (f) => !relatedRecords.every((r) => f in (r as Record<string, unknown>)),
  );

  if (fieldsToFetch.length === 0 || relatedRecords.length === 0) {
    return {
      queryCount: 0,
      prefetchedFields: [],
      recordCount: relatedRecords.length,
    };
  }

  return {
    queryCount: 1,
    prefetchedFields: fieldsToFetch,
    recordCount: relatedRecords.length,
  };
}

export function applyPrefetchResults<T extends Record<string, unknown>>(
  records: readonly T[],
  fields: readonly string[],
  values: Map<string, Map<string | number, unknown>>,
): T[] {
  return records.map((record) => {
    const id = record.id;
    const validId =
      typeof id === "string" || typeof id === "number" ? id : undefined;
    const updated = { ...record };

    for (const field of fields) {
      // Only set if field is not already present (undefined)
      if (!(field in updated) || updated[field] === undefined) {
        const fieldValues = values.get(field);
        if (validId !== undefined && fieldValues?.has(validId)) {
          updated[field] = fieldValues.get(validId);
        }
      }
    }

    return updated;
  });
}

export function applyRelatedPrefetchResults<T extends Record<string, unknown>>(
  records: readonly T[],
  field: string,
  fields: readonly string[],
  values: Map<string, Map<string | number, unknown>>,
): T[] {
  return records.map((record) => {
    const related = (record as Record<string, unknown>)[field];
    if (!related) {
      return record;
    }

    const relatedArray = Array.isArray(related) ? related : [related];
    const updatedRelated = relatedArray.map((r) => {
      const relatedRecord = r as T & { id: string | number };
      const updated = { ...relatedRecord };

      for (const f of fields) {
        const fieldValues = values.get(f);
        if (fieldValues && fieldValues.has(relatedRecord.id)) {
          updated[f] = fieldValues.get(relatedRecord.id);
        }
      }

      return updated;
    });

    const updated = { ...record };
    updated[field] = Array.isArray(related)
      ? updatedRelated
      : updatedRelated[0];
    return updated;
  });
}

export function prefetchScalarFields<T extends Record<string, unknown>>(
  records: readonly T[],
  fields: readonly string[],
  fetchFn: (
    ids: readonly (string | number)[],
    fields: readonly string[],
  ) => Map<string, Map<string | number, unknown>>,
): PrefetchResult {
  if (records.length === 0 || fields.length === 0) {
    return { queryCount: 0, prefetchedFields: [], recordCount: 0 };
  }

  const ids = records
    .map((r) => r.id)
    .filter((id): id is string | number => id != null);
  if (ids.length === 0) {
    return { queryCount: 0, prefetchedFields: [], recordCount: 0 };
  }

  fetchFn(ids, fields);

  return {
    queryCount: 1,
    prefetchedFields: fields,
    recordCount: ids.length,
  };
}

export function prefetchRelatedFields<T extends Record<string, unknown>>(
  records: readonly T[],
  field: string,
  fields: readonly string[],
  fetchFn: (
    ids: readonly (string | number)[],
    fields: readonly string[],
  ) => Map<string, Map<string | number, unknown>>,
): PrefetchResult {
  const relatedIds = new Set<string | number>();

  for (const record of records) {
    const related = (record as Record<string, unknown>)[field];
    if (Array.isArray(related)) {
      for (const r of related) {
        if (r && typeof r === "object" && "id" in r) {
          relatedIds.add((r as { id: string | number }).id);
        }
      }
    } else if (related && typeof related === "object" && "id" in related) {
      relatedIds.add((related as { id: string | number }).id);
    }
  }

  if (relatedIds.size === 0 || fields.length === 0) {
    return { queryCount: 0, prefetchedFields: [], recordCount: 0 };
  }

  const ids = [...relatedIds];
  fetchFn(ids, fields);

  return {
    queryCount: 1,
    prefetchedFields: fields,
    recordCount: ids.length,
  };
}
