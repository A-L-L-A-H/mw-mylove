export type ChatterMessageKind = "comment" | "note";

export interface ChatterMessage {
  readonly id: string;
  readonly recordId: string;
  readonly authorId: string;
  readonly kind: ChatterMessageKind;
  readonly body: string;
  readonly parentId?: string;
  readonly createdAt: string;
}

export class ChatterThreadStore {
  private readonly messages: ChatterMessage[] = [];

  post(msg: ChatterMessage): ChatterMessage {
    this.messages.push(msg);
    return msg;
  }

  listForRecord(recordId: string): readonly ChatterMessage[] {
    return this.messages.filter((m) => m.recordId === recordId);
  }
}
