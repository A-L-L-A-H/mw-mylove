export interface ComputeNode {
  readonly field: string;
  readonly depends: readonly string[];
  readonly compute: (values: Record<string, unknown>) => unknown;
}

export interface ComputeGraph {
  readonly nodes: Map<string, ComputeNode>;
  readonly order: readonly string[];
}

export class ComputeGraphError extends Error {
  readonly code: string;
  readonly cycle?: readonly string[];

  constructor(code: string, message: string, cycle?: readonly string[]) {
    super(message);
    this.name = "ComputeGraphError";
    this.code = code;
    this.cycle = cycle;
  }
}

export function buildComputeGraph(nodes: readonly ComputeNode[]): ComputeGraph {
  const nodeMap = new Map<string, ComputeNode>();
  for (const node of nodes) {
    if (nodeMap.has(node.field)) {
      throw new ComputeGraphError(
        "DUPLICATE_FIELD",
        `Duplicate compute field: ${node.field}`,
      );
    }
    nodeMap.set(node.field, node);
  }

  const visited = new Set<string>();
  const visiting = new Set<string>();
  const order: string[] = [];

  function visit(field: string): void {
    if (visiting.has(field)) {
      const cyclePath = [...visiting, field];
      throw new ComputeGraphError(
        "CYCLE_DETECTED",
        `Cycle detected in compute graph: ${cyclePath.join(" -> ")}`,
        cyclePath,
      );
    }
    if (visited.has(field)) {
      return;
    }

    const node = nodeMap.get(field);
    if (!node) {
      throw new ComputeGraphError(
        "MISSING_DEPENDENCY",
        `Missing dependency: ${field}`,
      );
    }

    visiting.add(field);
    for (const dep of node.depends) {
      visit(dep);
    }
    visiting.delete(field);

    visited.add(field);
    order.push(field);
  }

  for (const field of nodeMap.keys()) {
    if (!visited.has(field)) {
      visit(field);
    }
  }

  return { nodes: nodeMap, order };
}

export function evaluateComputeGraph(
  graph: ComputeGraph,
  initialValues: Record<string, unknown>,
): Record<string, unknown> {
  const values = { ...initialValues };

  for (const field of graph.order) {
    if (!(field in values)) {
      const node = graph.nodes.get(field);
      if (!node) {
        throw new ComputeGraphError(
          "MISSING_DEPENDENCY",
          `Missing compute node for field: ${field}`,
        );
      }
      const depValues: Record<string, unknown> = {};
      for (const dep of node.depends) {
        depValues[dep] = values[dep];
      }
      values[field] = node.compute(depValues);
    }
  }

  return values;
}

export function getComputeDependencies(
  graph: ComputeGraph,
  field: string,
): readonly string[] {
  const node = graph.nodes.get(field);
  if (!node) {
    return [];
  }
  return node.depends;
}

export function getComputedFields(graph: ComputeGraph): readonly string[] {
  return [...graph.nodes.keys()];
}
