export interface IdValidationResult {
  readonly valid: boolean;
  readonly kind: "NPWP" | "NIK";
  readonly normalized?: string;
  readonly reason?: string;
}

/** NPWP: 15 digits, formatted as XX.XXX.XXX.X-XXX.XXX or bare digits. */
export function validateNpwp(input: string): IdValidationResult {
  const digits = input.replaceAll(/[.\- ]/g, "");
  if (!/^\d{15}$/.test(digits)) {
    return {
      valid: false,
      kind: "NPWP",
      reason: "NPWP must contain exactly 15 digits",
    };
  }
  return {
    valid: true,
    kind: "NPWP",
    normalized: digits.replace(
      /^(\d{2})(\d{3})(\d{3})(\d)(\d{3})(\d{3})$/,
      "$1.$2.$3.$4-$5.$6",
    ),
  };
}

/** NIK: exactly 16 digits (Indonesian resident identity number). */
export function validateNik(input: string): IdValidationResult {
  const digits = input.replaceAll(/[.\- ]/g, "");
  if (!/^\d{16}$/.test(digits)) {
    return {
      valid: false,
      kind: "NIK",
      reason: "NIK must contain exactly 16 digits",
    };
  }
  return { valid: true, kind: "NIK", normalized: digits };
}
