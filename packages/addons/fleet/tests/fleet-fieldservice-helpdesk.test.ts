import { describe, expect, it } from "bun:test";

import {
  createFieldServiceWorksheet,
  createVehicleAssignment,
  FleetFieldServiceHelpdeskError,
  getWorksheetForTicket,
  linkTicketToWorksheet,
  type FieldServiceWorksheet,
  type HelpdeskTicket,
} from "../src/fleet-fieldservice-helpdesk";

describe("fleet-fieldservice-helpdesk", () => {
  it("creates vehicle assignment with valid date range", () => {
    const assignment = createVehicleAssignment([], {
      id: "va-1",
      vehicleId: "veh-1",
      technicianId: "tech-1",
      startDate: 1000,
      endDate: 2000,
    });

    expect(assignment.id).toBe("va-1");
    expect(assignment.vehicleId).toBe("veh-1");
    expect(assignment.startDate).toBe(1000);
    expect(assignment.endDate).toBe(2000);
    expect(assignment.status).toBe("scheduled");
  });

  it("rejects invalid date range (start >= end)", () => {
    expect(() =>
      createVehicleAssignment([], {
        id: "va-1",
        vehicleId: "veh-1",
        technicianId: "tech-1",
        startDate: 2000,
        endDate: 1000,
      }),
    ).toThrow(FleetFieldServiceHelpdeskError);

    expect(() =>
      createVehicleAssignment([], {
        id: "va-1",
        vehicleId: "veh-1",
        technicianId: "tech-1",
        startDate: 1500,
        endDate: 1500,
      }),
    ).toThrow(FleetFieldServiceHelpdeskError);
  });

  it("rejects overlapping vehicle assignment", () => {
    const existing = createVehicleAssignment([], {
      id: "va-1",
      vehicleId: "veh-1",
      technicianId: "tech-1",
      startDate: 1000,
      endDate: 2000,
    });

    expect(() =>
      createVehicleAssignment([existing], {
        id: "va-2",
        vehicleId: "veh-1",
        technicianId: "tech-2",
        startDate: 1500,
        endDate: 2500,
      }),
    ).toThrow(FleetFieldServiceHelpdeskError);
  });

  it("allows non-overlapping assignment for same vehicle", () => {
    const existing = createVehicleAssignment([], {
      id: "va-1",
      vehicleId: "veh-1",
      technicianId: "tech-1",
      startDate: 1000,
      endDate: 2000,
    });

    const next = createVehicleAssignment([existing], {
      id: "va-2",
      vehicleId: "veh-1",
      technicianId: "tech-2",
      startDate: 2000,
      endDate: 3000,
    });

    expect(next.id).toBe("va-2");
  });

  it("creates field service worksheet linked to ticket", () => {
    const worksheet = createFieldServiceWorksheet([], {
      id: "ws-1",
      ticketId: "tk-1",
      vehicleId: "veh-1",
      technicianId: "tech-1",
      tasks: ["Inspect engine", "Replace filter"],
    });

    expect(worksheet.id).toBe("ws-1");
    expect(worksheet.ticketId).toBe("tk-1");
    expect(worksheet.vehicleId).toBe("veh-1");
    expect(worksheet.tasks).toEqual(["Inspect engine", "Replace filter"]);
    expect(worksheet.createdAt).toBeGreaterThan(0);
  });

  it("links ticket to worksheet", () => {
    const ticket: HelpdeskTicket = {
      id: "tk-1",
      subject: "Engine noise",
      description: "Customer reports knocking sound",
      customerId: "cust-1",
      vehicleId: "veh-1",
      status: "open",
      createdAt: 1000,
      updatedAt: 1000,
    };

    const worksheet: FieldServiceWorksheet = {
      id: "ws-1",
      ticketId: "tk-1",
      vehicleId: "veh-1",
      technicianId: "tech-1",
      tasks: ["Inspect"],
      createdAt: 2000,
    };

    const updated = linkTicketToWorksheet(
      [ticket],
      [worksheet],
      "tk-1",
      "ws-1",
    );

    expect(updated.worksheetId).toBe("ws-1");
    expect(updated.status).toBe("in_progress");
    expect(updated.updatedAt).toBeGreaterThan(ticket.updatedAt);
  });

  it("rejects linking ticket to non-matching worksheet", () => {
    const ticket: HelpdeskTicket = {
      id: "tk-1",
      subject: "Engine noise",
      description: "Customer reports knocking sound",
      customerId: "cust-1",
      vehicleId: "veh-1",
      status: "open",
      createdAt: 1000,
      updatedAt: 1000,
    };

    const worksheet: FieldServiceWorksheet = {
      id: "ws-1",
      ticketId: "tk-999",
      vehicleId: "veh-1",
      technicianId: "tech-1",
      tasks: ["Inspect"],
      createdAt: 2000,
    };

    expect(() =>
      linkTicketToWorksheet([ticket], [worksheet], "tk-1", "ws-1"),
    ).toThrow(FleetFieldServiceHelpdeskError);
  });

  it("rejects linking non-existent ticket", () => {
    const worksheet: FieldServiceWorksheet = {
      id: "ws-1",
      ticketId: "tk-1",
      vehicleId: "veh-1",
      technicianId: "tech-1",
      tasks: ["Inspect"],
      createdAt: 2000,
    };

    expect(() =>
      linkTicketToWorksheet([], [worksheet], "tk-999", "ws-1"),
    ).toThrow(FleetFieldServiceHelpdeskError);
  });

  it("gets worksheet for ticket", () => {
    const worksheets: readonly FieldServiceWorksheet[] = [
      {
        id: "ws-1",
        ticketId: "tk-1",
        vehicleId: "veh-1",
        technicianId: "tech-1",
        tasks: ["A"],
        createdAt: 1000,
      },
      {
        id: "ws-2",
        ticketId: "tk-2",
        vehicleId: "veh-2",
        technicianId: "tech-2",
        tasks: ["B"],
        createdAt: 2000,
      },
    ];

    const found = getWorksheetForTicket(worksheets, "tk-1");
    expect(found).toBeDefined();
    expect(found?.id).toBe("ws-1");

    const notFound = getWorksheetForTicket(worksheets, "tk-999");
    expect(notFound).toBeUndefined();
  });
});
