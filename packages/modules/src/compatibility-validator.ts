export class CompatibilityError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "CompatibilityError";
  }
}

export interface CoreVersionRange {
  readonly minVersion: string;
  readonly maxVersion: string;
}

export interface CompatibilityVerdict {
  readonly moduleName: string;
  readonly version: string;
  readonly compatible: boolean;
  readonly reason?: string;
}

function compareSemver(a: string, b: string): number {
  const parse = (v: string) =>
    v.split(".").map((part) => Number.parseInt(part, 10));
  const [aParts, bParts] = [parse(a), parse(b)];
  for (let i = 0; i < Math.max(aParts.length, bParts.length); i += 1) {
    const left = aParts[i] ?? 0;
    const right = bParts[i] ?? 0;
    if (left !== right) {
      return left - right;
    }
  }
  return 0;
}

export class CompatibilityValidator {
  constructor(readonly coreRange: CoreVersionRange) {
    const semver = /^\d+\.\d+\.\d+$/;
    if (
      !semver.test(coreRange.minVersion) ||
      !semver.test(coreRange.maxVersion)
    ) {
      throw new CompatibilityError(
        "RANGE_INVALID",
        "RANGE_INVALID: range bounds must be semver: " +
          `${coreRange.minVersion}..${coreRange.maxVersion}`,
      );
    }
    if (compareSemver(coreRange.minVersion, coreRange.maxVersion) > 0) {
      throw new CompatibilityError(
        "RANGE_INVERTED",
        `RANGE_INVERTED: min greater than max: ${coreRange.minVersion} > ${coreRange.maxVersion}`,
      );
    }
  }

  validate(moduleName: string, version: string): CompatibilityVerdict {
    const moduleSemver = version.match(/^\d+\.\d+\.\d+/)?.[0];
    if (!moduleSemver) {
      throw new CompatibilityError(
        "VERSION_UNPARSEABLE",
        `VERSION_UNPARSEABLE: module version not semver-prefixed: ${version}`,
      );
    }
    if (compareSemver(moduleSemver, this.coreRange.minVersion) < 0) {
      return {
        moduleName,
        version,
        compatible: false,
        reason: `below core minimum ${this.coreRange.minVersion}`,
      };
    }
    if (compareSemver(moduleSemver, this.coreRange.maxVersion) > 0) {
      return {
        moduleName,
        version,
        compatible: false,
        reason: `above core maximum ${this.coreRange.maxVersion}`,
      };
    }
    return { moduleName, version, compatible: true };
  }

  validateAll(
    candidates: { name: string; version: string }[],
  ): CompatibilityVerdict[] {
    return candidates.map((candidate) =>
      this.validate(candidate.name, candidate.version),
    );
  }

  assertInstallable(candidates: { name: string; version: string }[]): void {
    const blocked = this.validateAll(candidates).filter(
      (verdict) => !verdict.compatible,
    );
    if (blocked.length > 0) {
      throw new CompatibilityError(
        "INSTALL_BLOCKED",
        `INSTALL_BLOCKED: incompatible modules: ${blocked
          .map((b) => `${b.name}@${b.version}`)
          .join(", ")}`,
      );
    }
  }
}
