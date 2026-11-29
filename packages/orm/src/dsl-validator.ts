const RESERVED_FIELD_NAMES = [
  "id",
  "create_uid",
  "create_date",
  "write_uid",
  "write_date",
  "__last_update",
] as const;

const ACCEPTED_RESERVED_CONVENTIONS = ["active"] as const;

export interface DslValidationError {
  readonly code: string;
  readonly message: string;
  readonly fieldName?: string;
}

export function validateModelDescriptor(
  descriptor: unknown,
): DslValidationError[] {
  const errors: DslValidationError[] = [];

  if (!descriptor || typeof descriptor !== "object") {
    errors.push({
      code: "INVALID_DESCRIPTOR",
      message: "Descriptor must be a non-null object",
    });
    return errors;
  }

  const desc = descriptor as Record<string, unknown>;

  if (desc.fields && typeof desc.fields === "object") {
    const fields = desc.fields as Record<string, unknown>;
    for (const fieldName of Object.keys(fields)) {
      if (
        RESERVED_FIELD_NAMES.includes(
          fieldName as (typeof RESERVED_FIELD_NAMES)[number],
        )
      ) {
        errors.push({
          code: "RESERVED_FIELD_NAME",
          message: `Field name "${fieldName}" is reserved and cannot be used`,
          fieldName,
        });
      }
    }
  }

  return errors;
}

export function validateFieldDescriptor(
  fieldName: string,
  _fieldDescriptor: unknown,
): DslValidationError[] {
  const errors: DslValidationError[] = [];

  if (
    RESERVED_FIELD_NAMES.includes(
      fieldName as (typeof RESERVED_FIELD_NAMES)[number],
    )
  ) {
    errors.push({
      code: "RESERVED_FIELD_NAME",
      message: `Field name "${fieldName}" is reserved and cannot be used`,
      fieldName,
    });
  }

  return errors;
}

export function isAcceptedReservedConvention(fieldName: string): boolean {
  return ACCEPTED_RESERVED_CONVENTIONS.includes(
    fieldName as (typeof ACCEPTED_RESERVED_CONVENTIONS)[number],
  );
}

export function validateAndAcceptReserved(fieldName: string): boolean {
  if (
    RESERVED_FIELD_NAMES.includes(
      fieldName as (typeof RESERVED_FIELD_NAMES)[number],
    )
  ) {
    return isAcceptedReservedConvention(fieldName);
  }
  return true;
}
