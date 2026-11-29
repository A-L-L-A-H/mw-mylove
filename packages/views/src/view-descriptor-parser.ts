export type ViewNodeTag =
  | "form"
  | "list"
  | "tree"
  | "field"
  | "button"
  | "group"
  | "notebook"
  | "page"
  | "sheet"
  | "header";

export interface ViewNodeAttrs {
  readonly [name: string]: string | undefined;
}

export interface ViewNode {
  readonly tag: ViewNodeTag;
  readonly attrs: ViewNodeAttrs;
  readonly children: readonly ViewNode[];
}

export interface ViewDescriptor {
  readonly root: ViewNode;
}

export interface ParseViewDescriptorOptions {
  readonly allowedTags?: readonly ViewNodeTag[];
}

const DEFAULT_ALLOWED_TAGS: readonly ViewNodeTag[] = [
  "form",
  "list",
  "tree",
  "field",
  "button",
  "group",
  "notebook",
  "page",
  "sheet",
  "header",
];

function isViewNodeTag(value: string): value is ViewNodeTag {
  return DEFAULT_ALLOWED_TAGS.includes(value as ViewNodeTag);
}

function parseNode(
  node: unknown,
  options: ParseViewDescriptorOptions,
  depth: number,
): ViewNode {
  const maxDepth = 64;
  if (depth > maxDepth) {
    throw new Error(`VIEW_PARSE_ERROR: max nesting depth ${maxDepth} exceeded`);
  }

  const allowed = options.allowedTags ?? DEFAULT_ALLOWED_TAGS;
  const allowedSet = new Set(allowed);

  if (node === null || node === undefined || typeof node !== "object") {
    throw new Error("VIEW_PARSE_ERROR: node must be an object");
  }

  const record = node as Record<string, unknown>;
  const tagRaw = record.tag;
  if (typeof tagRaw !== "string" || !isViewNodeTag(tagRaw)) {
    throw new Error(
      `VIEW_PARSE_ERROR: unknown or invalid node tag '${String(tagRaw)}'`,
    );
  }
  if (!allowedSet.has(tagRaw)) {
    throw new Error(
      `VIEW_PARSE_ERROR: node tag '${tagRaw}' is not allowed in this view`,
    );
  }

  const attrsRaw = record.attrs;
  const attrs: ViewNodeAttrs = {};
  if (attrsRaw !== undefined && attrsRaw !== null) {
    if (typeof attrsRaw !== "object" || Array.isArray(attrsRaw)) {
      throw new Error("VIEW_PARSE_ERROR: node attrs must be an object");
    }
    for (const [key, value] of Object.entries(
      attrsRaw as Record<string, unknown>,
    )) {
      if (typeof value !== "string" && value !== undefined) {
        throw new Error(`VIEW_PARSE_ERROR: attr '${key}' must be a string`);
      }
      attrs[key] = value as string | undefined;
    }
  }

  const childrenRaw = record.children;
  const children: ViewNode[] = [];
  if (childrenRaw !== undefined && childrenRaw !== null) {
    if (!Array.isArray(childrenRaw)) {
      throw new Error("VIEW_PARSE_ERROR: node children must be an array");
    }
    for (const child of childrenRaw) {
      children.push(parseNode(child, options, depth + 1));
    }
  }

  return { tag: tagRaw, attrs, children: Object.freeze(children) };
}

export function parseViewDescriptor(
  arch: unknown,
  options: ParseViewDescriptorOptions = {},
): ViewDescriptor {
  if (!Array.isArray(arch) || arch.length === 0) {
    throw new Error(
      "VIEW_PARSE_ERROR: arch must be a non-empty array of nodes",
    );
  }

  const rootNodes: ViewNode[] = [];
  for (const node of arch) {
    rootNodes.push(parseNode(node, options, 0));
  }

  if (rootNodes.length !== 1) {
    throw new Error(
      "VIEW_PARSE_ERROR: arch must contain exactly one root node",
    );
  }

  return { root: Object.freeze(rootNodes[0]) };
}
