export interface ImportExportPolicy {
  readonly allowImport: boolean;
  readonly accessibleFields: readonly string[];
}

export interface ImportRequest {
  readonly model: string;
  readonly rows: readonly Readonly<Record<string, unknown>>[];
  readonly policy: ImportExportPolicy;
}

export interface ExportRequest {
  readonly model: string;
  readonly fields: readonly string[];
  readonly policy: ImportExportPolicy;
}

export function validateImportAction(req: ImportRequest): {
  readonly ok: true;
  readonly model: string;
  readonly rowCount: number;
} {
  if (!req.policy.allowImport) {
    throw new Error(
      `IMPORT_FORBIDDEN: model '${req.model}' does not allow import`,
    );
  }
  return {
    ok: true,
    model: req.model,
    rowCount: req.rows.length,
  };
}

export function validateExportAction(req: ExportRequest): {
  readonly ok: true;
  readonly model: string;
  readonly fields: readonly string[];
} {
  const allowed = new Set(req.policy.accessibleFields);
  for (const field of req.fields) {
    if (!allowed.has(field)) {
      throw new Error(
        `EXPORT_FIELD_FORBIDDEN: field '${field}' is not accessible on '${req.model}'`,
      );
    }
  }
  return {
    ok: true,
    model: req.model,
    fields: req.fields,
  };
}
