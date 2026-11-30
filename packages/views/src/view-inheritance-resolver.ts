import type {
  ViewDescriptor,
  ViewNode,
  ViewNodeAttrs,
} from "./view-descriptor-parser.ts";

export type ViewInheritancePosition =
  "inside" | "replace" | "before" | "after" | "attributes";

export interface ViewInheritanceSpec {
  readonly locator: string;
  readonly position: ViewInheritancePosition;
  readonly nodes?: readonly ViewNode[];
  readonly attributes?: Readonly<Record<string, string | undefined>>;
  readonly priority?: number;
}

export interface ViewInheritanceDefinition {
  readonly name: string;
  readonly parent: ViewDescriptor;
  readonly extensions: readonly ViewInheritanceSpec[];
}

export interface ResolvedViewInheritance {
  readonly name: string;
  readonly descriptor: ViewDescriptor;
  readonly appliedLocators: readonly string[];
}

type ParsedLocator =
  | { readonly kind: "field"; readonly value: string }
  | { readonly kind: "tag"; readonly value: string };

interface ViewNodeMatch {
  readonly node: ViewNode;
  readonly path: readonly number[];
}

function parseLocator(locator: string): ParsedLocator {
  const fieldMatch = /^field\[name=([^\]]+)\]$/.exec(locator.trim());
  if (fieldMatch) {
    const fieldValue = fieldMatch[1];
    if (fieldValue !== undefined) {
      return { kind: "field", value: fieldValue };
    }
  }
  const tagMatch = /^tag\[([^\]]+)\]$/.exec(locator.trim());
  const tagValue = tagMatch?.[1];
  if (tagMatch && tagValue !== undefined) {
    return { kind: "tag", value: tagValue };
  }
  throw new TypeError(
    `VIEW_INHERITANCE_LOCATOR_INVALID: unsupported locator '${locator}'`,
  );
}

function matchesLocator(node: ViewNode, locator: ParsedLocator): boolean {
  if (locator.kind === "field") {
    return node.tag === "field" && node.attrs.name === locator.value;
  }
  return node.tag === locator.value;
}

function findMatches(
  root: ViewNode,
  locator: ParsedLocator,
): readonly ViewNodeMatch[] {
  const matches: ViewNodeMatch[] = [];
  function visit(node: ViewNode, path: readonly number[]): void {
    if (matchesLocator(node, locator)) {
      matches.push({ node, path });
    }
    for (const [index, child] of node.children.entries()) {
      visit(child, [...path, index]);
    }
  }
  visit(root, []);
  return matches;
}

function updateNodeAtPath(
  root: ViewNode,
  path: readonly number[],
  update: (node: ViewNode) => ViewNode,
): ViewNode {
  if (path.length === 0) {
    return update(root);
  }
  const index = path[0];
  if (index === undefined) {
    throw new Error("VIEW_INHERITANCE_INSTALL_FAILED: node path is stale");
  }
  const child = root.children[index];
  if (child === undefined) {
    throw new Error("VIEW_INHERITANCE_INSTALL_FAILED: node path is stale");
  }
  const children = [...root.children];
  children[index] = updateNodeAtPath(child, path.slice(1), update);
  return { ...root, children: Object.freeze(children) };
}

function requireSpecNodes(spec: ViewInheritanceSpec): readonly ViewNode[] {
  if (spec.nodes === undefined || spec.nodes.length === 0) {
    throw new TypeError(
      `VIEW_INHERITANCE_SPEC_INVALID: '${spec.position}' requires nodes`,
    );
  }
  return Object.freeze([...spec.nodes]);
}

function requireSpecAttributes(
  spec: ViewInheritanceSpec,
): Readonly<Record<string, string | undefined>> {
  if (spec.attributes === undefined) {
    throw new TypeError(
      "VIEW_INHERITANCE_SPEC_INVALID: 'attributes' requires attributes",
    );
  }
  return { ...spec.attributes };
}

function mergeAttributes(
  node: ViewNode,
  updates: Readonly<Record<string, string | undefined>>,
): ViewNodeAttrs {
  let merged: ViewNodeAttrs = { ...node.attrs };
  for (const [key, value] of Object.entries(updates)) {
    if (value === undefined) {
      const remaining: Record<string, string | undefined> = {};
      for (const [attrName, attrValue] of Object.entries(merged)) {
        if (attrName !== key) {
          remaining[attrName] = attrValue;
        }
      }
      merged = remaining;
    } else {
      merged = { ...merged, [key]: value };
    }
  }
  return merged;
}

function appendInside(
  root: ViewNode,
  path: readonly number[],
  nodes: readonly ViewNode[],
): ViewNode {
  return updateNodeAtPath(root, path, (node) => ({
    ...node,
    children: Object.freeze([...node.children, ...nodes]),
  }));
}

function insertSiblings(
  root: ViewNode,
  match: ViewNodeMatch,
  position: "before" | "after",
  nodes: readonly ViewNode[],
): ViewNode {
  if (match.path.length === 0) {
    throw new Error(
      `VIEW_INHERITANCE_INSTALL_FAILED: cannot insert '${position}' the root`,
    );
  }
  const parentPath = match.path.slice(0, -1);
  const index = match.path.at(-1);
  if (index === undefined) {
    throw new Error("VIEW_INHERITANCE_INSTALL_FAILED: node path is stale");
  }
  return updateNodeAtPath(root, parentPath, (parent) => {
    const children = [...parent.children];
    const offset = position === "before" ? index : index + 1;
    children.splice(offset, 0, ...nodes);
    return { ...parent, children: Object.freeze(children) };
  });
}

function replaceNode(
  root: ViewNode,
  match: ViewNodeMatch,
  nodes: readonly ViewNode[],
): ViewNode {
  if (match.path.length === 0) {
    if (nodes.length !== 1) {
      throw new Error(
        "VIEW_INHERITANCE_INSTALL_FAILED: root replacement needs one node",
      );
    }
    const replacement = nodes[0];
    if (replacement === undefined) {
      throw new Error(
        "VIEW_INHERITANCE_INSTALL_FAILED: root replacement needs one node",
      );
    }
    return replacement;
  }
  const parentPath = match.path.slice(0, -1);
  const index = match.path.at(-1);
  if (index === undefined) {
    throw new Error("VIEW_INHERITANCE_INSTALL_FAILED: node path is stale");
  }
  return updateNodeAtPath(root, parentPath, (parent) => {
    const children = [
      ...parent.children.slice(0, index),
      ...nodes,
      ...parent.children.slice(index + 1),
    ];
    return { ...parent, children: Object.freeze(children) };
  });
}

function applySpec(
  root: ViewNode,
  match: ViewNodeMatch,
  spec: ViewInheritanceSpec,
): ViewNode {
  switch (spec.position) {
    case "inside": {
      return appendInside(root, match.path, requireSpecNodes(spec));
    }
    case "replace": {
      return replaceNode(root, match, requireSpecNodes(spec));
    }
    case "before": {
      return insertSiblings(root, match, "before", requireSpecNodes(spec));
    }
    case "after": {
      return insertSiblings(root, match, "after", requireSpecNodes(spec));
    }
    case "attributes": {
      return updateNodeAtPath(root, match.path, (node) => ({
        ...node,
        attrs: mergeAttributes(node, requireSpecAttributes(spec)),
      }));
    }
  }
}

function orderedSpecs(
  extensions: readonly ViewInheritanceSpec[],
): readonly ViewInheritanceSpec[] {
  return extensions
    .map((spec, index) => ({ spec, index }))
    .sort((left, right) => {
      const priorityDifference =
        (left.spec.priority ?? 0) - (right.spec.priority ?? 0);
      return priorityDifference === 0
        ? left.index - right.index
        : priorityDifference;
    })
    .map((entry) => entry.spec);
}

export function resolveViewInheritance(
  definition: ViewInheritanceDefinition,
): ResolvedViewInheritance {
  let currentRoot = definition.parent.root;
  const appliedLocators: string[] = [];

  for (const spec of orderedSpecs(definition.extensions)) {
    const locator = parseLocator(spec.locator);
    const matches = findMatches(currentRoot, locator);
    if (matches.length === 0) {
      throw new Error(
        `VIEW_INHERITANCE_INSTALL_FAILED: locator '${spec.locator}' matched no node`,
      );
    }
    if (matches.length > 1) {
      throw new Error(
        `VIEW_INHERITANCE_INSTALL_FAILED: ambiguous locator '${
          spec.locator
        }' matched ${String(matches.length)} nodes`,
      );
    }
    const firstMatch = matches[0];
    if (firstMatch === undefined) {
      throw new Error(
        `VIEW_INHERITANCE_INSTALL_FAILED: locator '${spec.locator}' matched no node`,
      );
    }
    currentRoot = applySpec(currentRoot, firstMatch, spec);
    appliedLocators.push(spec.locator);
  }

  return {
    name: definition.name,
    descriptor: { root: Object.freeze(currentRoot) },
    appliedLocators: Object.freeze(appliedLocators),
  };
}
