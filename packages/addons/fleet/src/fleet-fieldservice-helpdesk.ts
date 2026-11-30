export type FleetFieldServiceHelpdeskErrorCode =
  | "INVALID_DATE_RANGE"
  | "VEHICLE_NOT_FOUND"
  | "TICKET_NOT_FOUND"
  | "WORKSHEET_NOT_FOUND"
  | "ASSIGNMENT_CONFLICT";

export class FleetFieldServiceHelpdeskError extends Error {
  readonly code: FleetFieldServiceHelpdeskErrorCode;

  constructor(code: FleetFieldServiceHelpdeskErrorCode, message: string) {
    super(message);
    this.name = "FleetFieldServiceHelpdeskError";
    this.code = code;
  }
}

export interface VehicleAssignment {
  readonly id: string;
  readonly vehicleId: string;
  readonly technicianId: string;
  readonly startDate: number;
  readonly endDate: number;
  readonly status: "scheduled" | "active" | "completed" | "cancelled";
}

export interface FieldServiceWorksheet {
  readonly id: string;
  readonly ticketId: string;
  readonly vehicleId: string;
  readonly technicianId: string;
  readonly tasks: readonly string[];
  readonly createdAt: number;
  readonly completedAt?: number;
}

export interface HelpdeskTicket {
  readonly id: string;
  readonly subject: string;
  readonly description: string;
  readonly customerId: string;
  readonly vehicleId?: string;
  readonly worksheetId?: string;
  readonly status: "open" | "in_progress" | "resolved" | "closed";
  readonly createdAt: number;
  readonly updatedAt: number;
}

export function createVehicleAssignment(
  assignments: readonly VehicleAssignment[],
  input: {
    id: string;
    vehicleId: string;
    technicianId: string;
    startDate: number;
    endDate: number;
  },
): VehicleAssignment {
  if (input.startDate >= input.endDate) {
    throw new FleetFieldServiceHelpdeskError(
      "INVALID_DATE_RANGE",
      "Assignment start date must be before end date",
    );
  }

  const conflict = assignments.find(
    (a) =>
      a.vehicleId === input.vehicleId &&
      a.status !== "cancelled" &&
      !(input.endDate <= a.startDate || input.startDate >= a.endDate),
  );
  if (conflict) {
    throw new FleetFieldServiceHelpdeskError(
      "ASSIGNMENT_CONFLICT",
      `Vehicle ${input.vehicleId} already assigned during this period`,
    );
  }

  return {
    id: input.id,
    vehicleId: input.vehicleId,
    technicianId: input.technicianId,
    startDate: input.startDate,
    endDate: input.endDate,
    status: "scheduled",
  };
}

export function createFieldServiceWorksheet(
  worksheets: readonly FieldServiceWorksheet[],
  input: {
    id: string;
    ticketId: string;
    vehicleId: string;
    technicianId: string;
    tasks: readonly string[];
  },
): FieldServiceWorksheet {
  if (!worksheets.some((w) => w.id === input.id)) {
    return {
      id: input.id,
      ticketId: input.ticketId,
      vehicleId: input.vehicleId,
      technicianId: input.technicianId,
      tasks: input.tasks,
      createdAt: Date.now(),
    };
  }
  throw new FleetFieldServiceHelpdeskError(
    "WORKSHEET_NOT_FOUND",
    "Worksheet ID already exists",
  );
}

export function linkTicketToWorksheet(
  tickets: readonly HelpdeskTicket[],
  worksheets: readonly FieldServiceWorksheet[],
  ticketId: string,
  worksheetId: string,
): HelpdeskTicket {
  const ticket = tickets.find((t) => t.id === ticketId);
  if (!ticket) {
    throw new FleetFieldServiceHelpdeskError(
      "TICKET_NOT_FOUND",
      `Ticket ${ticketId} not found`,
    );
  }

  const worksheet = worksheets.find((w) => w.id === worksheetId);
  if (!worksheet) {
    throw new FleetFieldServiceHelpdeskError(
      "WORKSHEET_NOT_FOUND",
      `Worksheet ${worksheetId} not found`,
    );
  }

  if (worksheet.ticketId !== ticketId) {
    throw new FleetFieldServiceHelpdeskError(
      "WORKSHEET_NOT_FOUND",
      `Worksheet ${worksheetId} does not belong to ticket ${ticketId}`,
    );
  }

  return {
    ...ticket,
    worksheetId,
    status: "in_progress",
    updatedAt: Date.now(),
  };
}

export function getWorksheetForTicket(
  worksheets: readonly FieldServiceWorksheet[],
  ticketId: string,
): FieldServiceWorksheet | undefined {
  return worksheets.find((w) => w.ticketId === ticketId);
}
