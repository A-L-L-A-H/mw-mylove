export class DependencySolverError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "DependencySolverError";
  }
}

export interface DependencyGraph {
  readonly [moduleName: string]: readonly string[];
}

export class DependencySolver {
  constructor(private readonly graph: DependencyGraph) {}

  /** Transitive closure of dependencies, dependencies-first install order. */
  resolveInstallOrder(root: string): string[] {
    const visited = new Set<string>();
    const order: string[] = [];
    const visit = (moduleName: string, path: string[]): void => {
      if (path.includes(moduleName)) {
        throw new DependencySolverError(
          "DEPENDENCY_CYCLE",
          `DEPENDENCY_CYCLE: ${[...path.slice(path.indexOf(moduleName)), moduleName].join(" -> ")}`,
        );
      }
      if (visited.has(moduleName)) {
        return;
      }
      visited.add(moduleName);
      const deps = this.graph[moduleName];
      if (deps === undefined) {
        throw new DependencySolverError(
          "MODULE_UNKNOWN",
          `MODULE_UNKNOWN: module not in graph: ${moduleName}`,
        );
      }
      for (const dependency of deps) {
        visit(dependency, [...path, moduleName]);
      }
      order.push(moduleName);
    };
    visit(root, []);
    return order.filter((name) => name !== root).concat(root);
  }

  /** Returns the full cycle path segment, e.g. ["a","b","c","a"]. */
  cyclePath(root: string): string[] {
    try {
      this.resolveInstallOrder(root);
    } catch (error) {
      if (
        error instanceof DependencySolverError &&
        error.code === "DEPENDENCY_CYCLE"
      ) {
        return error.message.split(": ")[1].split(" -> ");
      }
      throw error;
    }
    throw new DependencySolverError(
      "NO_CYCLE",
      `NO_CYCLE: no cycle reachable from ${root}`,
    );
  }

  missingDependencies(root: string): string[] {
    const missing = new Set<string>();
    const visit = (moduleName: string, path: string[]): void => {
      if (path.includes(moduleName)) {
        return;
      }
      const deps = this.graph[moduleName];
      if (deps === undefined) {
        missing.add(moduleName);
        return;
      }
      for (const dependency of deps) {
        visit(dependency, [...path, moduleName]);
      }
    };
    visit(root, []);
    return [...missing].sort();
  }
}
