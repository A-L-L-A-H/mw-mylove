export interface Department {
  readonly id: string;
  readonly name: string;
}

export interface Employee {
  readonly kind: "hr.employee";
  readonly id: string;
  readonly userId: string;
  readonly departmentId: string;
  readonly managerId: string | null;
}

export interface EmployeeLink {
  readonly employee: Employee;
  readonly department: Department;
}

export interface ManagementChain {
  readonly employeeId: string;
  readonly managerIds: readonly string[];
  readonly rootManagerId: string | null;
  readonly depth: number;
}

export function linkEmployeeUserDepartment(
  employee: Employee,
  departments: readonly Department[],
): EmployeeLink {
  const department = departments.find(
    (candidate) => candidate.id === employee.departmentId,
  );
  if (department === undefined) {
    throw new Error(
      `EMPLOYEE_DEPARTMENT_UNKNOWN: '${employee.departmentId}'`,
    );
  }
  if (employee.userId.trim().length === 0) {
    throw new Error(`EMPLOYEE_USER_REQUIRED: '${employee.id}'`);
  }
  return { employee, department };
}

/** Resolves manager hierarchy via managerId; detects cycles. */
export function resolveManagerChain(
  employees: readonly Employee[],
  employeeId: string,
): ManagementChain {
  const byId = new Map(employees.map((employee) => [employee.id, employee]));
  const first = byId.get(employeeId);
  if (first === undefined) {
    throw new Error(`EMPLOYEE_UNKNOWN: '${employeeId}'`);
  }
  const managers: string[] = [];
  const trail = new Set<string>([employeeId]);
  let cursor: Employee = first;
  while (cursor.managerId !== null) {
    if (trail.has(cursor.managerId)) {
      throw new Error(`EMPLOYEE_MANAGER_CYCLE: '${cursor.managerId}'`);
    }
    const manager = byId.get(cursor.managerId);
    if (manager === undefined) {
      throw new Error(
        `EMPLOYEE_MANAGER_UNKNOWN: '${cursor.managerId}'`,
      );
    }
    trail.add(manager.id);
    managers.push(manager.id);
    cursor = manager;
  }
  return {
    employeeId,
    managerIds: managers,
    rootManagerId: managers.at(-1) ?? null,
    depth: managers.length,
  };
}
