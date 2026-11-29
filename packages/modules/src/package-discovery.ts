export class DiscoveryError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "DiscoveryError";
  }
}

export interface ManifestData {
  readonly name: string;
  readonly version: string;
  readonly depends: string[];
}

export interface DiscoveredPackage {
  readonly path: string;
  readonly manifest: ManifestData;
}

function parseManifestJson(path: string, raw: string): ManifestData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new DiscoveryError(
      "MANIFEST_PARSE_FAILED",
      `MANIFEST_PARSE_FAILED: manifest is not valid JSON: ${path}`,
    );
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new DiscoveryError(
      "MANIFEST_PARSE_FAILED",
      `MANIFEST_PARSE_FAILED: manifest must be an object: ${path}`,
    );
  }
  const record = parsed as Record<string, unknown>;
  if (typeof record.name !== "string" || !record.name) {
    throw new DiscoveryError(
      "MANIFEST_NAME_INVALID",
      `MANIFEST_NAME_INVALID: manifest name must be non-empty string: ${path}`,
    );
  }
  if (typeof record.version !== "string" || !record.version) {
    throw new DiscoveryError(
      "MANIFEST_VERSION_INVALID",
      `MANIFEST_VERSION_INVALID: manifest version must be non-empty string: ${path}`,
    );
  }
  const depends = record.depends;
  if (depends !== undefined && !Array.isArray(depends)) {
    throw new DiscoveryError(
      "MANIFEST_DEPENDS_INVALID",
      `MANIFEST_DEPENDS_INVALID: depends must be an array: ${path}`,
    );
  }
  return {
    name: record.name,
    version: record.version,
    depends: (depends as string[] | undefined) ?? [],
  };
}

/**
 * Pure-data manifest reader: JSON.parse only, never eval/import of manifest
 * content (INV: no arbitrary code execution from package data).
 */
export function readManifest(path: string, rawJson: string): ManifestData {
  return parseManifestJson(path, rawJson);
}

export class PackageScanner {
  constructor(private readonly trustedRoots: string[]) {
    if (trustedRoots.length === 0) {
      throw new DiscoveryError(
        "TRUSTED_ROOTS_EMPTY",
        "TRUSTED_ROOTS_EMPTY: at least one trusted root required",
      );
    }
  }

  /** Reports which candidate paths are inside a trusted root. */
  trustedPaths(candidates: string[]): string[] {
    const normalizedRoots = this.trustedRoots.map(normalize);
    return candidates
      .filter((candidate) => {
        const resolved = resolveSegments(candidate);
        return normalizedRoots.some(
          (root) => resolved === root || resolved.startsWith(`${root}/`),
        );
      })
      .sort();
  }

  discover(
    candidates: { path: string; manifestJson: string }[],
  ): DiscoveredPackage[] {
    const trusted = this.trustedPaths(candidates.map((c) => c.path));
    return candidates
      .filter((c) => trusted.includes(resolveSegments(c.path)))
      .map((c) => ({
        path: c.path,
        manifest: parseManifestJson(c.path, c.manifestJson),
      }));
  }
}

function normalize(path: string): string {
  return path.replaceAll("\\", "/").replaceAll(/\/+/g, "/").replace(/\/$/, "");
}

function resolveSegments(path: string): string {
  const segments: string[] = [];
  for (const segment of normalize(path).split("/")) {
    if (segment === "..") {
      segments.pop();
    } else if (segment !== ".") {
      segments.push(segment);
    }
  }
  return segments.join("/");
}
