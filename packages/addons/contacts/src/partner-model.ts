export interface PartnerAddress {
  readonly street?: string;
  readonly city?: string;
  readonly postalCode?: string;
  readonly countryCode?: string;
}

export interface PartnerRecord extends PartnerAddress {
  readonly id: string;
  readonly name: string;
  readonly isCompany: boolean;
  readonly parentId?: string;
  readonly email?: string;
  readonly phone?: string;
}

export function createPartner(
  input: Omit<PartnerRecord, "isCompany"> & { isCompany?: boolean },
): PartnerRecord {
  return {
    ...input,
    isCompany: input.isCompany ?? false,
  };
}
