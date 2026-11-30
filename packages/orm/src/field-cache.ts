export interface CacheKey {
  readonly database: string;
  readonly registryGeneration: number;
  readonly model: string;
  readonly recordId: string | number;
  readonly field: string;
  readonly company: string | number | null;
  readonly lang: string;
  readonly scope: string;
}

export interface CacheEntry<T = unknown> {
  readonly key: CacheKey;
  readonly value: T;
  readonly timestamp: number;
  readonly ttl: number;
}

export interface CachePolicy {
  readonly maxSize: number;
  readonly defaultTtl: number;
  readonly invalidationTriggers: readonly string[];
}

export class FieldCache<T = unknown> {
  private cache = new Map<string, CacheEntry<T>>();
  private policy: CachePolicy;

  constructor(policy: Partial<CachePolicy> = {}) {
    this.policy = {
      maxSize: policy.maxSize ?? 10_000,
      defaultTtl: policy.defaultTtl ?? 300_000, // 5 minutes
      invalidationTriggers: policy.invalidationTriggers ?? [
        "policy_change",
        "registry_change",
      ],
    };
  }

  private buildKey(key: CacheKey): string {
    return [
      key.database,
      key.registryGeneration,
      key.model,
      key.recordId,
      key.field,
      key.company ?? "none",
      key.lang,
      key.scope,
    ].join(":");
  }

  get(key: CacheKey): T | undefined {
    const cacheKey = this.buildKey(key);
    const entry = this.cache.get(cacheKey);

    if (!entry) {
      return undefined;
    }

    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(cacheKey);
      return undefined;
    }

    return entry.value;
  }

  set(key: CacheKey, value: T, ttl?: number): void {
    const cacheKey = this.buildKey(key);

    if (this.cache.size >= this.policy.maxSize) {
      this.evictOldest();
    }

    this.cache.set(cacheKey, {
      key,
      value,
      timestamp: Date.now(),
      ttl: ttl ?? this.policy.defaultTtl,
    });
  }

  has(key: CacheKey): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: CacheKey): boolean {
    const cacheKey = this.buildKey(key);
    return this.cache.delete(cacheKey);
  }

  invalidateByPredicate(predicate: (entry: CacheEntry<T>) => boolean): number {
    let count = 0;
    for (const [key, entry] of this.cache.entries()) {
      if (predicate(entry)) {
        this.cache.delete(key);
        count++;
      }
    }
    return count;
  }

  invalidateByModel(model: string): number {
    return this.invalidateByPredicate((entry) => entry.key.model === model);
  }

  invalidateByRegistryGeneration(registryGeneration: number): number {
    return this.invalidateByPredicate(
      (entry) => entry.key.registryGeneration !== registryGeneration,
    );
  }

  invalidateByCompany(company: string | number): number {
    return this.invalidateByPredicate((entry) => entry.key.company === company);
  }

  invalidateByTrigger(trigger: string): number {
    if (!this.policy.invalidationTriggers.includes(trigger)) {
      return 0;
    }
    return this.invalidateByPredicate(() => true);
  }

  invalidateAll(): number {
    const count = this.cache.size;
    this.cache.clear();
    return count;
  }

  private evictOldest(): void {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.cache.entries()) {
      if (entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  size(): number {
    return this.cache.size;
  }

  clear(): void {
    this.cache.clear();
  }
}

export function createCacheKey(params: {
  database: string;
  registryGeneration: number;
  model: string;
  recordId: string | number;
  field: string;
  company?: string | number | null;
  lang?: string;
  scope?: string;
}): CacheKey {
  return {
    database: params.database,
    registryGeneration: params.registryGeneration,
    model: params.model,
    recordId: params.recordId,
    field: params.field,
    company: params.company ?? null,
    lang: params.lang ?? "en_US",
    scope: params.scope ?? "global",
  };
}
