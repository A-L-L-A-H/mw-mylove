export type MaintenanceEquipmentErrorCode =
  "EQUIPMENT_ASSET_NOT_FOUND" | "INVALID_MAINTENANCE_INTERVAL";

export class MaintenanceEquipmentError extends Error {
  readonly code: MaintenanceEquipmentErrorCode;

  constructor(code: MaintenanceEquipmentErrorCode, message: string) {
    super(message);
    this.name = "MaintenanceEquipmentError";
    this.code = code;
  }
}

export interface MaintenanceEquipment {
  readonly id: string;
  readonly name: string;
  readonly assetId?: string;
  readonly preventiveIntervalDays?: number;
}

export interface PreventiveRequest {
  readonly equipmentId: string;
  readonly dueDate: string;
}

export interface EquipmentAsset {
  readonly id: string;
  readonly name: string;
}

export function createEquipment(
  equipment: MaintenanceEquipment,
  assets: readonly EquipmentAsset[],
): MaintenanceEquipment {
  if (
    equipment.assetId &&
    !assets.some((asset) => asset.id === equipment.assetId)
  ) {
    throw new MaintenanceEquipmentError(
      "EQUIPMENT_ASSET_NOT_FOUND",
      `Asset '${equipment.assetId}' not found for equipment '${equipment.id}'`,
    );
  }
  const interval = equipment.preventiveIntervalDays;
  if (
    interval !== undefined &&
    (!Number.isInteger(interval) || interval <= 0)
  ) {
    throw new MaintenanceEquipmentError(
      "INVALID_MAINTENANCE_INTERVAL",
      `Equipment '${equipment.id}' has invalid preventive interval`,
    );
  }
  return equipment;
}

export function schedulePreventiveRequest(
  equipment: MaintenanceEquipment,
  fromDate: Date,
): PreventiveRequest | null {
  const intervalDays = equipment.preventiveIntervalDays;
  if (!equipment.assetId || intervalDays === undefined) {
    return null;
  }
  const due = new Date(fromDate);
  due.setUTCDate(due.getUTCDate() + intervalDays);
  return { equipmentId: equipment.id, dueDate: due.toISOString() };
}
