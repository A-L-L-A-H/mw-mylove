export type ActivityStatus = "pending" | "done" | "cancelled";

export interface ActivityItem {
  readonly id: string;
  readonly recordId: string;
  readonly summary: string;
  readonly assigneeId: string;
  readonly dueAt: string;
  readonly status: ActivityStatus;
}

export class ActivityEngine {
  private readonly items = new Map<string, ActivityItem>();

  schedule(item: Omit<ActivityItem, "status">): ActivityItem {
    const created: ActivityItem = { ...item, status: "pending" };
    this.items.set(created.id, created);
    return created;
  }

  complete(id: string): ActivityItem {
    const existing = this.items.get(id);
    if (!existing) {
      throw new Error(`Activity '${id}' not found`);
    }
    const updated: ActivityItem = { ...existing, status: "done" };
    this.items.set(id, updated);
    return updated;
  }

  listOverdue(nowIso: string): readonly ActivityItem[] {
    return Array.from(this.items.values()).filter(
      (item) => item.status === "pending" && item.dueAt < nowIso
    );
  }
}
