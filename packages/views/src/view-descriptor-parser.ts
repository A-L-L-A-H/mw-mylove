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
  readonly model?: string;
  readonly viewType?: string;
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

const MAX_DEPTH = 64;

function isViewNodeTag(value: unknown): value is ViewNodeTag {
  return typeof value === "string" && DEFAULT_ALLOWED_TAGS.includes(value);
}

function parseAttrs(value: unknown): ViewNodeAttrs {
  if (value === undefined || value === null) {
    return {};
  }
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError("VIEW_PARSE_ERROR: node attrs must be an object");
  }
  const attrs: ViewNodeAttrs = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw !== "string" && raw !== undefined) {
      throw new TypeError(`VIEW_PARSE_ERROR: attr '${key}' must be a string`);
    }
    attrs[key] = raw;
  }
  return attrs;
}

function parseChildren(
  value: unknown,
  options: ParseViewDescriptorOptions,
  depth: number,
): readonly ViewNode[] {
  if (value === undefined || value === null) {
    return [];
  }
  if (!Array.isArray(value)) {
    throw new TypeError("VIEW_PARSE_ERROR: node children must be an array");
  }
  return value.map((child) => parseNode(child, options, depth + 1));
}

function parseNode(
  node: unknown,
  options: ParseViewDescriptorOptions,
  depth: number,
): ViewNode {
  if (depth > MAX_DEPTH) {
    throw new Error(
      `VIEW_PARSE_ERROR: max nesting depth ${String(MAX_DEPTH)} exceeded`,
    );
  }

  if (node === null || node === undefined || typeof node !== "object") {
    throw new TypeError("VIEW_PARSE_ERROR: node must be an object");
  }

  const record = node as Record<string, unknown>;
  const tagRaw = record.tag;
  if (!isViewNodeTag(tagRaw)) {
    throw new TypeError(
      `VIEW_PARSE_ERROR: unknown or invalid node tag '${String(tagRaw)}'`,
    );
  }

  const allowed = options.allowedTags ?? DEFAULT_ALLOWED_TAGS;
  const allowedSet = new Set(allowed);
  if (!allowedSet.has(tagRaw)) {
    throw new TypeError(
      `VIEW_PARSE_ERROR: node tag '${tagRaw}' is not allowed in this view`,
    );
  }

  const attrs = parseAttrs(record.attrs);
  const children = parseChildren(record.children, options, depth);

  return { tag: tagRaw, attrs, children: Object.freeze(children) };
}

export function parseViewDescriptor(
  arch: unknown,
  options: ParseViewDescriptorOptions = {},
): ViewDescriptor {
  if (!Array.isArray(arch) || arch.length === 0) {
    throw new TypeError(
      "VIEW_PARSE_ERROR: arch must be a non-empty array of nodes",
    );
  }

  const rootNodes: ViewNode[] = [];
  for (const node of arch) {
    rootNodes.push(parseNode(node, options, 0));
  }

  if (rootNodes.length !== 1) {
    throw new TypeError(
      "VIEW_PARSE_ERROR: arch must contain exactly one root node",
    );
  }

  return { root: Object.freeze(rootNodes[0]) };
}
