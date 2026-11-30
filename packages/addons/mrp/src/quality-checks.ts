export type QualityCheckErrorCode =
  "INVALID_QUALITY_CHECK_STATE" | "CONTROL_POINT_NOT_FOUND";

export class QualityCheckError extends Error {
  readonly code: QualityCheckErrorCode;

  constructor(code: QualityCheckErrorCode, message: string) {
    super(message);
    this.name = "QualityCheckError";
    this.code = code;
  }
}

export interface ControlPoint {
  readonly id: string;
  readonly name: string;
}

export interface QualityCheck {
  readonly id: string;
  readonly controlPointId: string;
  readonly status: "pending" | "passed" | "failed";
  readonly disposition?: string;
}

export function createControlPoint(point: ControlPoint): ControlPoint {
  return point;
}

export function createQualityCheck(
  check: QualityCheck,
  controlPoints: readonly ControlPoint[],
): QualityCheck {
  if (!controlPoints.some((point) => point.id === check.controlPointId)) {
    throw new QualityCheckError(
      "CONTROL_POINT_NOT_FOUND",
      `Control point '${check.controlPointId}' not found`,
    );
  }
  return check;
}

export function recordDisposition(
  check: QualityCheck,
  disposition: string,
): QualityCheck {
  if (check.status !== "failed") {
    throw new QualityCheckError(
      "INVALID_QUALITY_CHECK_STATE",
      `Cannot record a disposition for a '${check.status}' check`,
    );
  }
  return { ...check, disposition };
}
