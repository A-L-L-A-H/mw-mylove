import type { Environment } from "./env-api.ts";

export interface CompanyGuardConfig {
  readonly allowedCompanies: readonly (string | number)[];
  readonly checkCompanyField: string;
}

export class CompanyGuardError extends Error {
  readonly code: string;
  readonly companyId: string | number;
  readonly allowedCompanies: readonly (string | number)[];

  constructor(
    code: string,
    message: string,
    companyId: string | number,
    allowedCompanies: readonly (string | number)[],
  ) {
    super(`${code}: ${message}`);
    this.name = "CompanyGuardError";
    this.code = code;
    this.companyId = companyId;
    this.allowedCompanies = allowedCompanies;
  }
}

export function validateCompanyAccess(
  env: Environment,
  config: CompanyGuardConfig,
): void {
  const userCompany = env.company;

  if (userCompany === null) {
    throw new CompanyGuardError(
      "NO_COMPANY",
      "User has no company assigned",
      "none",
      config.allowedCompanies,
    );
  }

  if (!config.allowedCompanies.includes(userCompany)) {
    throw new CompanyGuardError(
      "COMPANY_NOT_ALLOWED",
      `Company ${userCompany} not in allowed companies: ${config.allowedCompanies.join(", ")}`,
      userCompany,
      config.allowedCompanies,
    );
  }
}

export function checkCompany(
  record: Record<string, unknown>,
  config: CompanyGuardConfig,
): void {
  const recordCompany = record[config.checkCompanyField];

  if (recordCompany === undefined || recordCompany === null) {
    return; // No company field, skip check
  }

  const envCompany = record[config.checkCompanyField];
  const allowedCompanies = config.allowedCompanies;

  if (!allowedCompanies.includes(envCompany)) {
    throw new CompanyGuardError(
      "CROSS_COMPANY_VIOLATION",
      `Cross-company access denied: record belongs to company ${envCompany}, ` +
        `user allowed companies: ${allowedCompanies.join(", ")}`,
      envCompany,
      allowedCompanies,
    );
  }
}

export function checkCompanyRelation(
  sourceRecord: Record<string, unknown>,
  targetRecord: Record<string, unknown>,
  config: CompanyGuardConfig,
): void {
  const sourceCompany = sourceRecord[config.checkCompanyField];
  const targetCompany = targetRecord[config.checkCompanyField];

  if (sourceCompany === undefined || targetCompany === undefined) {
    return; // No company field to check
  }

  if (sourceCompany !== targetCompany) {
    throw new CompanyGuardError(
      "CROSS_COMPANY_RELATION",
      `Cross-company relation: source company ${sourceCompany} != target company ${targetCompany}`,
      targetCompany,
      [sourceCompany],
    );
  }
}

export function createCompanyGuard(config: CompanyGuardConfig): {
  validateAccess: (env: Environment) => void;
  checkRecord: (record: Record<string, unknown>) => void;
  checkRelation: (
    source: Record<string, unknown>,
    target: Record<string, unknown>,
  ) => void;
} {
  return {
    validateAccess: (env) => {
      validateCompanyAccess(env, config);
    },
    checkRecord: (record) => {
      checkCompany(record, config);
    },
    checkRelation: (source, target) => {
      checkCompanyRelation(source, target, config);
    },
  };
}

export function filterByCompany<T extends Record<string, unknown>>(
  records: readonly T[],
  config: CompanyGuardConfig,
): T[] {
  return records.filter((record) => {
    const company = record[config.checkCompanyField];
    return company === undefined || config.allowedCompanies.includes(company);
  });
}

export function assertSameCompany(
  records: readonly Record<string, unknown>[],
  checkCompanyField: string,
): void {
  const companies = new Set<string | number>();

  for (const record of records) {
    const company = record[checkCompanyField];
    if (company !== undefined && company !== null) {
      companies.add(company);
    }
  }

  if (companies.size > 1) {
    throw new CompanyGuardError(
      "MULTIPLE_COMPANIES",
      `Records belong to multiple companies: ${[...companies].join(", ")}`,
      [...companies][0],
      [...companies],
    );
  }
}
