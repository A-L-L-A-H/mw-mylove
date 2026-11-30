import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";

export interface SearchFieldMeta {
  readonly string?: string;
  readonly type?: string;
  readonly searchable?: boolean;
}

export interface SavedSearchFilter {
  readonly id: string;
  readonly name: string;
  readonly userId: string;
  readonly model: string;
  readonly domain: readonly unknown[];
}

export interface SearchRenderInput {
  readonly descriptor: ViewDescriptor;
  readonly fieldsMeta: Readonly<Record<string, SearchFieldMeta>>;
  readonly savedFilters: readonly SavedSearchFilter[];
  readonly currentUserId: string;
}

export interface RenderedSearchField {
  readonly name: string;
  readonly label: string;
  readonly type: string;
}

export interface RenderedSearchView {
  readonly model: string;
  readonly fields: readonly RenderedSearchField[];
  readonly savedFilters: readonly SavedSearchFilter[];
}

function toSearchField(
  node: SearchRenderInput["descriptor"]["root"]["children"][number],
  fieldsMeta: Readonly<Record<string, SearchFieldMeta>>,
): RenderedSearchField | null {
  if (node.tag !== "field" || typeof node.attrs.name !== "string") {
    return null;
  }
  const name = node.attrs.name;
  const meta = fieldsMeta[name];
  if (meta?.searchable === false) {
    return null;
  }
  return {
    name,
    label: node.attrs.string ?? meta?.string ?? name,
    type: meta?.type ?? "char",
  };
}

function collectSearchFields(input: SearchRenderInput): RenderedSearchField[] {
  const fields: RenderedSearchField[] = [];
  for (const node of input.descriptor.root.children) {
    const field = toSearchField(node, input.fieldsMeta);
    if (field) {
      fields.push(field);
    }
  }
  return fields;
}

export function renderSearchView(input: SearchRenderInput): RenderedSearchView {
  const fields = collectSearchFields(input);

  const scopedFilters = input.savedFilters.filter(
    (filter) =>
      filter.model === input.descriptor.model &&
      filter.userId === input.currentUserId,
  );

  return {
    model: input.descriptor.model ?? "",
    fields,
    savedFilters: scopedFilters,
  };
}
