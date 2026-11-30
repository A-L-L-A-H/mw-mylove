import { describe, expect, test } from "bun:test";
import {
  PaperFormatRegistry,
  ReportActionRegistry,
} from "../src/report-paperformat.ts";

const A4 = {
  name: "a4",
  pageWidthMm: 210,
  pageHeightMm: 297,
  marginTopMm: 10,
  marginBottomMm: 10,
  marginLeftMm: 15,
  marginRightMm: 15,
};

describe("PaperFormatRegistry", () => {
  test("stores page size and margins", () => {
    const registry = new PaperFormatRegistry();
    const format = registry.register(A4);
    expect(format.pageWidthMm).toBe(210);
    expect(format.pageHeightMm).toBe(297);
    expect(format.marginTopMm).toBe(10);
    expect(registry.get("a4")).toBe(format);
  });

  test("rejects non-positive page size", () => {
    const registry = new PaperFormatRegistry();
    expect(() =>
      registry.register({ ...A4, name: "bad", pageWidthMm: 0 }),
    ).toThrow("PAGE_SIZE_INVALID");
  });

  test("rejects negative margins", () => {
    const registry = new PaperFormatRegistry();
    expect(() =>
      registry.register({ ...A4, name: "neg", marginLeftMm: -1 }),
    ).toThrow("MARGIN_INVALID");
  });

  test("rejects duplicate format", () => {
    const registry = new PaperFormatRegistry();
    registry.register(A4);
    expect(() => registry.register({ ...A4 })).toThrow("FORMAT_EXISTS");
  });

  test("unknown format throws", () => {
    const registry = new PaperFormatRegistry();
    expect(() => registry.get("letter")).toThrow("FORMAT_NOT_FOUND");
  });
});

describe("ReportActionRegistry", () => {
  test("binds model and template with paper format", () => {
    const formats = new PaperFormatRegistry();
    formats.register(A4);
    const reports = new ReportActionRegistry(formats);
    const action = reports.register({
      name: "report_invoice",
      bindingModel: "account.invoice",
      template: "invoice_report",
      paperFormat: "a4",
    });
    expect(action.bindingModel).toBe("account.invoice");
    expect(action.template).toBe("invoice_report");
    expect(reports.forModel("account.invoice")).toEqual([action]);
  });

  test("requires binding model", () => {
    const formats = new PaperFormatRegistry();
    formats.register(A4);
    const reports = new ReportActionRegistry(formats);
    expect(() =>
      reports.register({
        name: "r",
        bindingModel: "",
        template: "t",
        paperFormat: "a4",
      }),
    ).toThrow("BINDING_MODEL_REQUIRED");
  });

  test("requires template", () => {
    const formats = new PaperFormatRegistry();
    formats.register(A4);
    const reports = new ReportActionRegistry(formats);
    expect(() =>
      reports.register({
        name: "r",
        bindingModel: "m",
        template: "",
        paperFormat: "a4",
      }),
    ).toThrow("TEMPLATE_REQUIRED");
  });

  test("requires existing paper format", () => {
    const formats = new PaperFormatRegistry();
    const reports = new ReportActionRegistry(formats);
    expect(() =>
      reports.register({
        name: "r",
        bindingModel: "m",
        template: "t",
        paperFormat: "a4",
      }),
    ).toThrow("FORMAT_NOT_FOUND");
  });

  test("rejects duplicate action", () => {
    const formats = new PaperFormatRegistry();
    formats.register(A4);
    const reports = new ReportActionRegistry(formats);
    const base = {
      name: "r",
      bindingModel: "m",
      template: "t",
      paperFormat: "a4",
    };
    reports.register(base);
    expect(() => reports.register({ ...base })).toThrow("ACTION_EXISTS");
  });
});
