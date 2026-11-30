import { describe, expect, it } from "bun:test";
import {
  linkEmployeeUserDepartment,
  resolveManagerChain,
  type Department,
  type Employee,
} from "../src/hr-employee";

const departments: readonly Department[] = [
  { id: "DEP-ENG", name: "Engineering" },
  { id: "DEP-FIN", name: "Finance" },
];

function employee(
  id: string,
  managerId: string | null,
  departmentId = "DEP-ENG",
): Employee {
  return {
    kind: "hr.employee",
    id,
    userId: `USER-${id}`,
    departmentId,
    managerId,
  };
}

describe("HR employee", () => {
  it("employee links to user and department", () => {
    const link = linkEmployeeUserDepartment(
      employee("EMP-1", null),
      departments,
    );

    expect(link.employee.id).toBe("EMP-1");
    expect(link.employee.userId).toBe("USER-EMP-1");
    expect(link.department.name).toBe("Engineering");
  });

  it("manager hierarchy resolves", () => {
    const employees = [
      employee("EMP-1", null),
      employee("EMP-2", "EMP-1"),
      employee("EMP-3", "EMP-2"),
    ];

    const chain = resolveManagerChain(employees, "EMP-3");

    expect(chain.employeeId).toBe("EMP-3");
    expect(chain.managerIds).toEqual(["EMP-2", "EMP-1"]);
    expect(chain.rootManagerId).toBe("EMP-1");
    expect(chain.depth).toBe(2);
    expect(resolveManagerChain(employees, "EMP-1").rootManagerId).toBeNull();
  });

  it("rejects unknown department, user and manager", () => {
    expect(() =>
      linkEmployeeUserDepartment(
        { ...employee("EMP-4", null), departmentId: "DEP-GHOST" },
        departments,
      ),
    ).toThrow("EMPLOYEE_DEPARTMENT_UNKNOWN");

    expect(() =>
      linkEmployeeUserDepartment(
        { ...employee("EMP-5", null), userId: "  " },
        departments,
      ),
    ).toThrow("EMPLOYEE_USER_REQUIRED");

    expect(() =>
      resolveManagerChain([employee("EMP-6", "EMP-GHOST")], "EMP-6"),
    ).toThrow("EMPLOYEE_MANAGER_UNKNOWN");

    expect(() => resolveManagerChain([], "EMP-GHOST")).toThrow(
      "EMPLOYEE_UNKNOWN",
    );
  });

  it("detects manager cycles", () => {
    expect(() =>
      resolveManagerChain(
        [employee("EMP-A", "EMP-B"), employee("EMP-B", "EMP-A")],
        "EMP-A",
      ),
    ).toThrow("EMPLOYEE_MANAGER_CYCLE");
  });
});
