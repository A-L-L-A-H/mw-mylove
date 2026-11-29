export class GroupsError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "GroupsError";
    this.code = code;
  }
}

export interface Group {
  readonly name: string;
  readonly implies: readonly string[];
}

export interface PrivilegeRow {
  readonly group: string;
  readonly model: string;
  readonly operation: string;
}

export class GroupRegistry {
  readonly #groups = new Map<string, Group>();
  readonly #privileges: PrivilegeRow[] = [];
  readonly #userMemberships = new Map<string, Set<string>>();

  defineGroup(name: string, implies: readonly string[] = []): void {
    if (this.#groups.has(name)) {
      throw new GroupsError("GROUP_EXISTS", `Group ${name} already defined`);
    }
    for (const implied of implies) {
      if (!this.#groups.has(implied)) {
        throw new GroupsError(
          "IMPLIED_GROUP_NOT_FOUND",
          `Group ${name} implies unknown group ${implied}`,
        );
      }
    }
    this.#groups.set(name, { name, implies });
  }

  get(name: string): Group | undefined {
    return this.#groups.get(name);
  }

  require(name: string): Group {
    const group = this.#groups.get(name);
    if (!group) {
      throw new GroupsError("GROUP_NOT_FOUND", `Group ${name} not defined`);
    }
    return group;
  }

  impliedGroups(name: string): string[] {
    const group = this.require(name);
    const result = new Set<string>();
    const stack = [...group.implies];
    while (stack.length > 0) {
      const current = stack.pop();
      if (current === undefined) continue;
      if (result.has(current)) continue;
      result.add(current);
      stack.push(...(this.#groups.get(current)?.implies ?? []));
    }
    return [...result];
  }

  addPrivilege(row: PrivilegeRow): void {
    this.require(row.group);
    if (!row.operation) {
      throw new GroupsError(
        "EMPTY_OPERATION",
        `Privilege for ${row.group} has empty operation`,
      );
    }
    this.#privileges.push(row);
  }

  privilegesOf(group: string): PrivilegeRow[] {
    this.require(group);
    return this.#privileges.filter((p) => p.group === group);
  }

  effectivePrivileges(group: string): PrivilegeRow[] {
    this.require(group);
    const allGroups = new Set([group, ...this.impliedGroups(group)]);
    return this.#privileges.filter((p) => allGroups.has(p.group));
  }

  addUserToGroup(user: string, group: string): void {
    this.require(group);
    const memberships = this.#userMemberships.get(user) ?? new Set<string>();
    memberships.add(group);
    this.#userMemberships.set(user, memberships);
  }

  userHasPrivilege(user: string, model: string, operation: string): boolean {
    const memberships = this.#userMemberships.get(user) ?? new Set<string>();
    for (const group of memberships) {
      const effective = this.effectivePrivileges(group);
      if (
        effective.some((p) => p.model === model && p.operation === operation)
      ) {
        return true;
      }
    }
    return false;
  }
}
