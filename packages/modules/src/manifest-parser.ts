export class ManifestParseError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ManifestParseError";
  }
}

const ALLOWED_FIELDS = [
  "name",
  "version",
  "depends",
  "externalDependencies",
  "license",
  "summary",
] as const;

export type ManifestFieldName = (typeof ALLOWED_FIELDS)[number];

export interface ParsedManifest {
  readonly name: string;
  readonly version: string;
  readonly depends: string[];
  readonly externalDependencies: string[];
  readonly license: string;
  readonly summary: string;
}

const SEMVER_PATTERN = /^\d+\.\d+\.\d+/;

export function parseManifest(
  rawJson: string,
  sourcePath: string,
): ParsedManifest {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new ManifestParseError(
      "MANIFEST_JSON_INVALID",
      `MANIFEST_JSON_INVALID: not valid JSON: ${sourcePath}`,
    );
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new ManifestParseError(
      "MANIFEST_OBJECT_INVALID",
      `MANIFEST_OBJECT_INVALID: manifest must be an object: ${sourcePath}`,
    );
  }
  const record = parsed as Record<string, unknown>;
  for (const field of Object.keys(record)) {
    if (!ALLOWED_FIELDS.includes(field as ManifestFieldName)) {
      throw new ManifestParseError(
        "MANIFEST_FIELD_UNKNOWN",
        `MANIFEST_FIELD_UNKNOWN: unknown manifest field: ${field}`,
      );
    }
  }
  for (const required of ["name", "version"] as const) {
    if (typeof record[required] !== "string" || !record[required]) {
      throw new ManifestParseError(
        "MANIFEST_FIELD_REQUIRED",
        `MANIFEST_FIELD_REQUIRED: missing required field: ${required}`,
      );
    }
  }
  if (!SEMVER_PATTERN.test(record.version as string)) {
    throw new ManifestParseError(
      "MANIFEST_VERSION_FORMAT",
      `MANIFEST_VERSION_FORMAT: version must start with semver: ${record.version}`,
    );
  }
  const depends = record.depends ?? [];
  if (!Array.isArray(depends) || depends.some((d) => typeof d !== "string")) {
    throw new ManifestParseError(
      "MANIFEST_DEPENDS_INVALID",
      `MANIFEST_DEPENDS_INVALID: depends must be string array: ${sourcePath}`,
    );
  }
  const externalDependencies = record.externalDependencies ?? [];
  if (
    !Array.isArray(externalDependencies) ||
    externalDependencies.some((d) => typeof d !== "string")
  ) {
    throw new ManifestParseError(
      "MANIFEST_EXTERNAL_DEPS_INVALID",
      `MANIFEST_EXTERNAL_DEPS_INVALID: externalDependencies must be string array: ${sourcePath}`,
    );
  }
  if ((depends as string[]).includes(record.name as string)) {
    throw new ManifestParseError(
      "MANIFEST_SELF_DEPENDENCY",
      `MANIFEST_SELF_DEPENDENCY: module cannot depend on itself: ${record.name}`,
    );
  }
  return {
    name: record.name as string,
    version: record.version as string,
    depends: depends as string[],
    externalDependencies: externalDependencies as string[],
    license: typeof record.license === "string" ? record.license : "",
    summary: typeof record.summary === "string" ? record.summary : "",
  };
}

export interface CompatibilityCheck {
  readonly compatible: boolean;
  readonly reason?: string;
}

export function checkCompatibility(
  manifest: Pick<ParsedManifest, "version">,
  platformVersion: string,
): CompatibilityCheck {
  const moduleVersion = manifest.version.match(SEMVER_PATTERN)?.[0] ?? "";
  const platformMajor = platformVersion.split(".").slice(0, 1).join("");
  const moduleMajor = moduleVersion.split(".").slice(0, 1).join("");
  if (moduleMajor !== platformMajor) {
    return {
      compatible: false,
      reason: `major mismatch: module ${moduleVersion} vs platform ${platformVersion}`,
    };
  }
  return { compatible: true };
}
