export type UserRole = "bootstrap" | "operator";

export interface UserRow {
  readonly login: string;
  readonly role: UserRole;
  readonly allowedCompanies: readonly (string | number)[];
  readonly defaultCompany?: string | number;
}

export class UsersCompanyError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "UsersCompanyError";
    this.code = code;
  }
}

export class UsersCompanyRegistry {
  readonly #users = new Map<string, UserRow>();
  readonly #companies = new Set<string | number>();
  #bootstrapped = false;

  registerCompany(id: string | number): void {
    if (this.#companies.has(id)) {
      throw new UsersCompanyError(
        "COMPANY_EXISTS",
        `Company ${id} already registered`,
      );
    }
    this.#companies.add(id);
  }

  companyExists(id: string | number): boolean {
    return this.#companies.has(id);
  }

  createUser(
    login: string,
    allowedCompanies: readonly (string | number)[],
    defaultCompany?: string | number,
  ): UserRow {
    if (this.#users.has(login)) {
      throw new UsersCompanyError(
        "USER_EXISTS",
        `User ${login} already exists`,
      );
    }

    for (const companyId of allowedCompanies) {
      if (!this.#companies.has(companyId)) {
        throw new UsersCompanyError(
          "UNKNOWN_COMPANY",
          `User ${login} references unknown company ${companyId}`,
        );
      }
    }

    if (
      defaultCompany !== undefined &&
      !allowedCompanies.includes(defaultCompany)
    ) {
      throw new UsersCompanyError(
        "DEFAULT_COMPANY_NOT_ALLOWED",
        `Default company ${defaultCompany} not in allowed companies for ${login}`,
      );
    }

    const role: UserRole = this.#bootstrapped ? "operator" : "bootstrap";
    this.#bootstrapped = true;

    const user: UserRow = { login, role, allowedCompanies, defaultCompany };
    this.#users.set(login, user);
    return user;
  }

  getUser(login: string): UserRow | undefined {
    return this.#users.get(login);
  }

  requireUser(login: string): UserRow {
    const user = this.#users.get(login);
    if (!user) {
      throw new UsersCompanyError("USER_NOT_FOUND", `User ${login} not found`);
    }
    return user;
  }

  validateCompanyAccess(login: string, companyId: string | number): void {
    const user = this.requireUser(login);
    if (!user.allowedCompanies.includes(companyId)) {
      throw new UsersCompanyError(
        "COMPANY_NOT_ALLOWED",
        `User ${login} not allowed company ${companyId}`,
      );
    }
  }

  bootstrapUserOf(): UserRow {
    for (const user of this.#users.values()) {
      if (user.role === "bootstrap") return user;
    }
    throw new UsersCompanyError(
      "NO_BOOTSTRAP_USER",
      "No bootstrap user exists",
    );
  }

  listUsers(): UserRow[] {
    return [...this.#users.values()];
  }
}
