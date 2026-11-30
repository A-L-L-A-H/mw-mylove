export class ReportFormatError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ReportFormatError";
  }
}

export interface PaperFormat {
  readonly name: string;
  readonly pageWidthMm: number;
  readonly pageHeightMm: number;
  readonly marginTopMm: number;
  readonly marginBottomMm: number;
  readonly marginLeftMm: number;
  readonly marginRightMm: number;
}

export class PaperFormatRegistry {
  private readonly formats = new Map<string, PaperFormat>();

  register(input: PaperFormat): PaperFormat {
    const dims = [input.pageWidthMm, input.pageHeightMm];
    const margins = [
      input.marginTopMm,
      input.marginBottomMm,
      input.marginLeftMm,
      input.marginRightMm,
    ];
    if (dims.some((d) => d <= 0)) {
      throw new ReportFormatError(
        "PAGE_SIZE_INVALID",
        `PAGE_SIZE_INVALID: page dimensions must be positive for ${input.name}`,
      );
    }
    if (margins.some((m) => m < 0)) {
      throw new ReportFormatError(
        "MARGIN_INVALID",
        `MARGIN_INVALID: margins must be non-negative for ${input.name}`,
      );
    }
    if (this.formats.has(input.name)) {
      throw new ReportFormatError(
        "FORMAT_EXISTS",
        `FORMAT_EXISTS: paper format already registered: ${input.name}`,
      );
    }
    this.formats.set(input.name, input);
    return input;
  }

  get(name: string): PaperFormat {
    const format = this.formats.get(name);
    if (!format) {
      throw new ReportFormatError(
        "FORMAT_NOT_FOUND",
        `FORMAT_NOT_FOUND: paper format not found: ${name}`,
      );
    }
    return format;
  }
}

export interface ReportAction {
  readonly name: string;
  readonly bindingModel: string;
  readonly template: string;
  readonly paperFormat: string;
}

export class ReportActionRegistry {
  constructor(private readonly formats: PaperFormatRegistry) {}

  private readonly actions = new Map<string, ReportAction>();

  register(input: ReportAction): ReportAction {
    if (!input.bindingModel) {
      throw new ReportFormatError(
        "BINDING_MODEL_REQUIRED",
        `BINDING_MODEL_REQUIRED: report action ${input.name} needs a binding model`,
      );
    }
    if (!input.template) {
      throw new ReportFormatError(
        "TEMPLATE_REQUIRED",
        `TEMPLATE_REQUIRED: report action ${input.name} needs a template`,
      );
    }
    this.formats.get(input.paperFormat);
    if (this.actions.has(input.name)) {
      throw new ReportFormatError(
        "ACTION_EXISTS",
        `ACTION_EXISTS: report action already registered: ${input.name}`,
      );
    }
    this.actions.set(input.name, input);
    return input;
  }

  get(name: string): ReportAction {
    const action = this.actions.get(name);
    if (!action) {
      throw new ReportFormatError(
        "ACTION_NOT_FOUND",
        `ACTION_NOT_FOUND: report action not found: ${name}`,
      );
    }
    return action;
  }

  forModel(bindingModel: string): ReportAction[] {
    return [...this.actions.values()].filter(
      (a) => a.bindingModel === bindingModel,
    );
  }
}
