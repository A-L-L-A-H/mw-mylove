export interface WidgetDescriptor {
  readonly name: string;
  readonly fieldTypes: readonly string[];
  readonly props: readonly string[];
  readonly runtimeVersion: string;
}

export class WidgetRegistry {
  private readonly byName = new Map<string, WidgetDescriptor>();
  private readonly byFieldType = new Map<string, WidgetDescriptor>();

  public register(widget: WidgetDescriptor): void {
    if (!widget.runtimeVersion) {
      throw new TypeError(
        `WIDGET_VERSION_REQUIRED: '${widget.name}' must declare runtimeVersion`,
      );
    }
    this.byName.set(widget.name, widget);
    for (const ft of widget.fieldTypes) {
      this.byFieldType.set(ft, widget);
    }
  }

  public resolveForFieldType(fieldType: string): WidgetDescriptor | undefined {
    return this.byFieldType.get(fieldType);
  }

  public get(name: string): WidgetDescriptor | undefined {
    return this.byName.get(name);
  }
}
