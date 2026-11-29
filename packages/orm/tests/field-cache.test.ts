import { describe, expect, test, beforeEach } from "bun:test";
import {
  FieldCache,
  createCacheKey,
  type CacheKey,
  type CachePolicy,
} from "../src/field-cache.ts";

describe("field-cache (W050)", () => {
  let cache: FieldCache<string>;

  beforeEach(() => {
    cache = new FieldCache({ maxSize: 100, defaultTtl: 1000 });
  });

  test("cache key includes database registry generation model record field company lang scope", () => {
    const key = createCacheKey({
      database: "prod_db",
      registryGeneration: 5,
      model: "res.partner",
      recordId: 42,
      field: "name",
      company: 1,
      lang: "en_US",
      scope: "user",
    });

    expect(key.database).toBe("prod_db");
    expect(key.registryGeneration).toBe(5);
    expect(key.model).toBe("res.partner");
    expect(key.recordId).toBe(42);
    expect(key.field).toBe("name");
    expect(key.company).toBe(1);
    expect(key.lang).toBe("en_US");
    expect(key.scope).toBe("user");
  });

  test("cache key defaults for optional fields", () => {
    const key = createCacheKey({
      database: "test_db",
      registryGeneration: 1,
      model: "product.product",
      recordId: 100,
      field: "list_price",
    });

    expect(key.company).toBeNull();
    expect(key.lang).toBe("en_US");
    expect(key.scope).toBe("global");
  });

  test("get returns value for valid key", () => {
    const key = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "test.model",
      recordId: 1,
      field: "test_field",
    });

    cache.set(key, "cached_value");
    const result = cache.get(key);

    expect(result).toBe("cached_value");
  });

  test("get returns undefined for missing key", () => {
    const key = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "test.model",
      recordId: 1,
      field: "test_field",
    });

    const result = cache.get(key);

    expect(result).toBeUndefined();
  });

  test("get returns undefined for expired entry", () => {
    const key = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "test.model",
      recordId: 1,
      field: "test_field",
    });

    cache.set(key, "value", 1); // 1ms TTL

    // Wait for expiry
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const result = cache.get(key);
        expect(result).toBeUndefined();
        resolve();
      }, 5);
    });
  });

  test("has returns true for existing valid entry", () => {
    const key = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "test.model",
      recordId: 1,
      field: "test_field",
    });

    cache.set(key, "value");

    expect(cache.has(key)).toBe(true);
  });

  test("has returns false for missing or expired entry", () => {
    const key = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "test.model",
      recordId: 1,
      field: "test_field",
    });

    expect(cache.has(key)).toBe(false);

    cache.set(key, "value", 1);
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        expect(cache.has(key)).toBe(false);
        resolve();
      }, 5);
    });
  });

  test("delete removes entry", () => {
    const key = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "test.model",
      recordId: 1,
      field: "test_field",
    });

    cache.set(key, "value");
    const deleted = cache.delete(key);

    expect(deleted).toBe(true);
    expect(cache.has(key)).toBe(false);
  });

  test("delete returns false for non-existent key", () => {
    const key = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "test.model",
      recordId: 1,
      field: "test_field",
    });

    const deleted = cache.delete(key);

    expect(deleted).toBe(false);
  });

  test("invalidateByModel removes entries for model", () => {
    const key1 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model.a",
      recordId: 1,
      field: "field1",
    });
    const key2 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model.b",
      recordId: 1,
      field: "field1",
    });
    const key3 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model.a",
      recordId: 2,
      field: "field2",
    });

    cache.set(key1, "v1");
    cache.set(key2, "v2");
    cache.set(key3, "v3");

    const count = cache.invalidateByModel("model.a");

    expect(count).toBe(2);
    expect(cache.has(key1)).toBe(false);
    expect(cache.has(key2)).toBe(true);
    expect(cache.has(key3)).toBe(false);
  });

  test("invalidateByRegistryGeneration removes stale entries", () => {
    const key1 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
    });
    const key2 = createCacheKey({
      database: "db",
      registryGeneration: 2,
      model: "model",
      recordId: 1,
      field: "field",
    });

    cache.set(key1, "v1");
    cache.set(key2, "v2");

    const count = cache.invalidateByRegistryGeneration(2);

    expect(count).toBe(1);
    expect(cache.has(key1)).toBe(false);
    expect(cache.has(key2)).toBe(true);
  });

  test("invalidateByCompany removes entries for company", () => {
    const key1 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
      company: 1,
    });
    const key2 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
      company: 2,
    });

    cache.set(key1, "v1");
    cache.set(key2, "v2");

    const count = cache.invalidateByCompany(1);

    expect(count).toBe(1);
    expect(cache.has(key1)).toBe(false);
    expect(cache.has(key2)).toBe(true);
  });

  test("policy change invalidates authorization cache", () => {
    const key1 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
    });
    const key2 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 2,
      field: "field",
    });

    cache.set(key1, "v1");
    cache.set(key2, "v2");

    const count = cache.invalidateByTrigger("policy_change");

    expect(count).toBe(2);
    expect(cache.size()).toBe(0);
  });

  test("invalidateByTrigger ignores unknown triggers", () => {
    const cacheWithPolicy = new FieldCache({
      invalidationTriggers: ["registry_change"],
    });

    const key = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
    });

    cacheWithPolicy.set(key, "value");
    const count = cacheWithPolicy.invalidateByTrigger("policy_change");

    expect(count).toBe(0);
    expect(cacheWithPolicy.has(key)).toBe(true);
  });

  test("invalidateAll clears entire cache", () => {
    for (let i = 0; i < 10; i++) {
      const key = createCacheKey({
        database: "db",
        registryGeneration: 1,
        model: "model",
        recordId: i,
        field: "field",
      });
      cache.set(key, `value${i}`);
    }

    const count = cache.invalidateAll();

    expect(count).toBe(10);
    expect(cache.size()).toBe(0);
  });

  test("evictOldest when maxSize reached", () => {
    const smallCache = new FieldCache({ maxSize: 3, defaultTtl: 60000 });

    for (let i = 0; i < 3; i++) {
      const key = createCacheKey({
        database: "db",
        registryGeneration: 1,
        model: "model",
        recordId: i,
        field: "field",
      });
      smallCache.set(key, `value${i}`);
    }

    expect(smallCache.size()).toBe(3);

    // Add one more, should evict oldest
    const newKey = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 99,
      field: "field",
    });
    smallCache.set(newKey, "new_value");

    expect(smallCache.size()).toBe(3);
    expect(smallCache.has(newKey)).toBe(true);
  });

  test("clear empties cache", () => {
    const key = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
    });

    cache.set(key, "value");
    cache.clear();

    expect(cache.size()).toBe(0);
    expect(cache.has(key)).toBe(false);
  });

  test("different scope creates different cache entries", () => {
    const key1 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
      scope: "user",
    });
    const key2 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
      scope: "global",
    });

    cache.set(key1, "user_value");
    cache.set(key2, "global_value");

    expect(cache.get(key1)).toBe("user_value");
    expect(cache.get(key2)).toBe("global_value");
  });

  test("different lang creates different cache entries", () => {
    const key1 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
      lang: "en_US",
    });
    const key2 = createCacheKey({
      database: "db",
      registryGeneration: 1,
      model: "model",
      recordId: 1,
      field: "field",
      lang: "fr_FR",
    });

    cache.set(key1, "english");
    cache.set(key2, "french");

    expect(cache.get(key1)).toBe("english");
    expect(cache.get(key2)).toBe("french");
  });
});