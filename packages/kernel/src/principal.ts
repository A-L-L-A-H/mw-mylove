export interface PrincipalGroup {
  readonly id: number;
  readonly name: string;
}

export interface PrincipalInput {
  id: number;
  login: string;
  groups?: readonly PrincipalGroup[];
  active_companies?: readonly number[];
}

export interface Grant {
  readonly operation: "c" | "r" | "u" | "d";
  readonly model: string;
  readonly group_id: number;
}

export class Principal {
  readonly id: number;
  readonly login: string;
  readonly groups: readonly PrincipalGroup[];
  readonly active_companies: readonly number[];

  constructor(input: PrincipalInput) {
    this.id = input.id;
    this.login = input.login;
    this.groups = input.groups ?? [];
    this.active_companies = input.active_companies ?? [];
  }

  resolveGroupIds(): readonly number[] {
    return this.groups.map((g) => g.id);
  }

  resolveActiveCompanies(): readonly number[] {
    return this.active_companies;
  }

  resolveGrants(allGrants: readonly Grant[]): readonly Grant[] {
    const groupIds = new Set(this.resolveGroupIds());
    return allGrants.filter((g) => groupIds.has(g.group_id));
  }
}
