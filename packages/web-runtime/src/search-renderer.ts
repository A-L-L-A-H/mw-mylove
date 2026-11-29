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

export function renderSearchView(input: SearchRenderInput): RenderedSearchView {
  const fields: RenderedSearchField[] = [];
  for (const node of input.descriptor.root.children) {
    if (node.tag !== "field" || typeof node.attrs.name !== "string") {
      continue;
    }
    const name = node.attrs.name;
    const meta = input.fieldsMeta[name];
    if (meta?.searchable === false) {
      continue;
    }
    fields.push({
      name,
      label: node.attrs.string ?? meta?.string ?? name,
      type: meta?.type ?? "char",
    });
  }

  const scopedFilters = input.savedFilters.filter(
    (filter) =>
      filter.model === input.descriptor.model &&
      filter.userId === input.currentUserId,
  );

  return {
    model: input.descriptor.model,
    fields,
    savedFilters: scopedFilters,
  };
}
