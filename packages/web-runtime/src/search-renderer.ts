export interface SearchFieldDescriptor {
  readonly name: string;
  readonly label: string;
  readonly searchable: boolean;
}

export interface SavedFilterDescriptor {
  readonly id: string;
  readonly name: string;
  readonly owner: string;
  readonly terms: readonly string[];
}

export interface SearchRenderRequest {
  readonly fields: readonly SearchFieldDescriptor[];
  readonly savedFilters: readonly SavedFilterDescriptor[];
  readonly viewer: string;
}

export interface RenderedSearchField {
  readonly name: string;
  readonly label: string;
}

export interface RenderedSavedFilter {
  readonly id: string;
  readonly name: string;
  readonly terms: readonly string[];
}

export interface RenderedSearch {
  readonly fields: readonly RenderedSearchField[];
  readonly savedFilters: readonly RenderedSavedFilter[];
  readonly server: {
    readonly scope: string;
    readonly applied: true;
  };
}

export function renderSearch(request: SearchRenderRequest): RenderedSearch {
  const fieldNames = new Set<string>();
  for (const field of request.fields) {
    if (field.name.length === 0 || fieldNames.has(field.name)) {
      throw new Error("SEARCH_RENDER_FIELD_NAME_INVALID");
    }
    fieldNames.add(field.name);
  }

  const filterIds = new Set<string>();
  for (const savedFilter of request.savedFilters) {
    if (savedFilter.id.length === 0 || filterIds.has(savedFilter.id)) {
      throw new Error("SEARCH_RENDER_FILTER_ID_INVALID");
    }
    filterIds.add(savedFilter.id);
  }

  return {
    fields: Object.freeze(
      request.fields
        .filter((field) => field.searchable)
        .map((field) =>
          Object.freeze({
            name: field.name,
            label: field.label,
          }),
        ),
    ),
    savedFilters: Object.freeze(
      request.savedFilters
        .filter((savedFilter) => savedFilter.owner === request.viewer)
        .map((savedFilter) =>
          Object.freeze({
            id: savedFilter.id,
            name: savedFilter.name,
            terms: Object.freeze([...savedFilter.terms]),
          }),
        ),
    ),
    server: Object.freeze({ scope: request.viewer, applied: true as const }),
  };
}
