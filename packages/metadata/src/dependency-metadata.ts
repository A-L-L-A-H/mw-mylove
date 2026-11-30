export class DependencyMetadataError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "DependencyMetadataError";
    this.code = code;
  }
}

export interface DependencyRow {
  readonly module: string;
  readonly dependsOn: string;
}

export interface ExclusionRow {
  readonly module: string;
  readonly incompatibleWith: string;
}

export class DependencyMetadata {
  readonly #dependencies: DependencyRow[] = [];
  readonly #exclusions: ExclusionRow[] = [];

  addDependency(row: DependencyRow): void {
    if (row.module === row.dependsOn) {
      throw new DependencyMetadataError(
        "SELF_DEPENDENCY",
        `Module ${row.module} cannot depend on itself`,
      );
    }
    const duplicate = this.#dependencies.some(
      (d) => d.module === row.module && d.dependsOn === row.dependsOn,
    );
    if (duplicate) {
      throw new DependencyMetadataError(
        "DUPLICATE_DEPENDENCY",
        `Dependency ${row.module} -> ${row.dependsOn} already declared`,
      );
    }
    this.#dependencies.push(row);
  }

  addExclusion(row: ExclusionRow): void {
    if (row.module === row.incompatibleWith) {
      throw new DependencyMetadataError(
        "SELF_EXCLUSION",
        `Module ${row.module} cannot exclude itself`,
      );
    }
    const duplicate = this.#exclusions.some(
      (e) =>
        e.module === row.module && e.incompatibleWith === row.incompatibleWith,
    );
    if (duplicate) {
      throw new DependencyMetadataError(
        "DUPLICATE_EXCLUSION",
        `Exclusion ${row.module} -> ${row.incompatibleWith} already declared`,
      );
    }
    this.#exclusions.push(row);
  }

  hardDependenciesOf(module: string): string[] {
    return this.#dependencies
      .filter((d) => d.module === module)
      .map((d) => d.dependsOn);
  }

  exclusionsOf(module: string): string[] {
    return this.#exclusions
      .filter((e) => e.module === module)
      .map((e) => e.incompatibleWith);
  }

  dependentsOf(module: string): string[] {
    return this.#dependencies
      .filter((d) => d.dependsOn === module)
      .map((d) => d.module);
  }

  isCompatible(module: string, other: string): boolean {
    const excluded = this.#exclusions.some(
      (e) =>
        (e.module === module && e.incompatibleWith === other) ||
        (e.module === other && e.incompatibleWith === module),
    );
    return !excluded;
  }

  hasCycle(): boolean {
    const graph = new Map<string, string[]>();
    for (const d of this.#dependencies) {
      const list = graph.get(d.module) ?? [];
      list.push(d.dependsOn);
      graph.set(d.module, list);
    }

    const visiting = new Set<string>();
    const visited = new Set<string>();

    const visit = (node: string): boolean => {
      if (visiting.has(node)) return true;
      if (visited.has(node)) return false;
      visiting.add(node);
      for (const dep of graph.get(node) ?? []) {
        if (visit(dep)) return true;
      }
      visiting.delete(node);
      visited.add(node);
      return false;
    };

    for (const node of graph.keys()) {
      if (visit(node)) return true;
    }
    return false;
  }
}
