export type WorkCenterErrorCode =
  | "INVALID_WORK_CENTER_CAPACITY"
  | "WORK_CENTER_NOT_FOUND"
  | "INVALID_ROUTING_OPERATION";

export class WorkCenterError extends Error {
  readonly code: WorkCenterErrorCode;

  constructor(code: WorkCenterErrorCode, message: string) {
    super(message);
    this.name = "WorkCenterError";
    this.code = code;
  }
}

export interface WorkCenter {
  readonly id: string;
  readonly name: string;
  readonly capacityPerHour: number;
}

export interface RoutingOperation {
  readonly id: string;
  readonly sequence: number;
  readonly workCenterId: string;
  readonly durationMinutes: number;
}

export function createWorkCenter(workCenter: WorkCenter): WorkCenter {
  if (
    !Number.isFinite(workCenter.capacityPerHour) ||
    workCenter.capacityPerHour <= 0
  ) {
    throw new WorkCenterError(
      "INVALID_WORK_CENTER_CAPACITY",
      `Work center '${workCenter.id}' has invalid capacity '${String(workCenter.capacityPerHour)}'`,
    );
  }
  return workCenter;
}

export function createRoutingOperation(
  operation: RoutingOperation,
  workCenters: readonly WorkCenter[],
): RoutingOperation {
  if (
    !Number.isInteger(operation.sequence) ||
    operation.sequence < 1 ||
    !Number.isFinite(operation.durationMinutes) ||
    operation.durationMinutes <= 0
  ) {
    throw new WorkCenterError(
      "INVALID_ROUTING_OPERATION",
      `Routing operation '${operation.id}' has invalid sequence or duration`,
    );
  }
  if (
    !workCenters.some((workCenter) => workCenter.id === operation.workCenterId)
  ) {
    throw new WorkCenterError(
      "WORK_CENTER_NOT_FOUND",
      `Work center '${operation.workCenterId}' not found for operation '${operation.id}'`,
    );
  }
  return operation;
}
