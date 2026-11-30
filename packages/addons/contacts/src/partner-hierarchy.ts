export interface HierarchyNode {
  readonly id: string;
  readonly parentId?: string;
}

export function computeParentPath(
  nodes: readonly HierarchyNode[],
  id: string,
): string {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const chain: string[] = [];
  let current = byId.get(id);
  const visited = new Set<string>();
  while (current) {
    if (visited.has(current.id)) {
      break;
    }
    visited.add(current.id);
    chain.unshift(current.id);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return chain.join("/");
}

export function findDescendants(
  nodes: readonly HierarchyNode[],
  rootId: string,
): readonly string[] {
  const result: string[] = [];
  const queue: string[] = [rootId];
  const seen = new Set<string>([rootId]);

  while (queue.length > 0) {
    const parent = queue.shift();
    if (!parent) {
      continue;
    }
    for (const node of nodes) {
      if (node.parentId === parent && !seen.has(node.id)) {
        seen.add(node.id);
        result.push(node.id);
        queue.push(node.id);
      }
    }
  }
  return result;
}
