import type { ViewDescriptor } from "./view-descriptor-parser.ts";

export interface ViewLineageRecord {
  readonly id: string;
  readonly model: string;
  readonly viewType: string;
  readonly descriptor: ViewDescriptor;
  readonly origin: "generated" | "custom";
  readonly generator_version: string;
  readonly source_model_hash: string;
}

export interface RegenerateViewInput {
  readonly id: string;
  readonly model: string;
  readonly viewType: string;
  readonly descriptor: ViewDescriptor;
  readonly generator_version: string;
  readonly source_model_hash: string;
}

export class ViewLineageStore {
  private readonly records = new Map<string, ViewLineageRecord>();

  public saveGenerated(input: RegenerateViewInput): ViewLineageRecord {
    const existing = this.records.get(input.id);
    if (existing && existing.origin === "custom") {
      return existing;
    }

    const record: ViewLineageRecord = {
      id: input.id,
      model: input.model,
      viewType: input.viewType,
      descriptor: input.descriptor,
      origin: "generated",
      generator_version: input.generator_version,
      source_model_hash: input.source_model_hash,
    };
    this.records.set(input.id, record);
    return record;
  }

  public saveCustomOverride(
    id: string,
    descriptor: ViewDescriptor,
    generator_version = "custom",
    source_model_hash = "custom",
  ): ViewLineageRecord {
    const existing = this.records.get(id);
    const record: ViewLineageRecord = {
      id,
      model: descriptor.model ?? "",
      viewType: descriptor.viewType ?? "",
      descriptor,
      origin: "custom",
      generator_version: existing?.generator_version ?? generator_version,
      source_model_hash: existing?.source_model_hash ?? source_model_hash,
    };
    this.records.set(id, record);
    return record;
  }

  public get(id: string): ViewLineageRecord | undefined {
    return this.records.get(id);
  }
}
