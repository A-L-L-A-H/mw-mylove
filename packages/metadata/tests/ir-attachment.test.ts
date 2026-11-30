import { describe, expect, test } from "bun:test";
import {
  AttachmentError,
  AttachmentStore,
  SignedUrlIssuer,
} from "../src/ir-attachment.ts";

const CHECKSUM = "a".repeat(64);

describe("AttachmentStore", () => {
  test("stores checksum and storage backend", () => {
    const store = new AttachmentStore();
    const record = store.register({
      name: "invoice.pdf",
      checksum: CHECKSUM,
      backend: "filestore",
      mimeType: "application/pdf",
      size: 1024,
    });
    expect(record.checksum).toBe(CHECKSUM);
    expect(record.backend).toBe("filestore");
    expect(record.mimeType).toBe("application/pdf");
  });

  test("rejects invalid checksum", () => {
    const store = new AttachmentStore();
    expect(() =>
      store.register({ name: "bad", checksum: "nothex", backend: "db" }),
    ).toThrow("CHECKSUM_INVALID");
  });

  test("rejects duplicate name", () => {
    const store = new AttachmentStore();
    store.register({ name: "dup", checksum: CHECKSUM, backend: "db" });
    expect(() =>
      store.register({ name: "dup", checksum: CHECKSUM, backend: "db" }),
    ).toThrow("ATTACHMENT_EXISTS");
  });

  test("unknown attachment throws", () => {
    const store = new AttachmentStore();
    expect(() => store.get("missing")).toThrow("ATTACHMENT_NOT_FOUND");
  });

  test("defaults mimeType and size", () => {
    const store = new AttachmentStore();
    const record = store.register({
      name: "raw.bin",
      checksum: CHECKSUM,
      backend: "s3",
    });
    expect(record.mimeType).toBe("application/octet-stream");
    expect(record.size).toBe(0);
  });
});

describe("SignedUrlIssuer", () => {
  test("expiry equals policy ttl", () => {
    const issuer = new SignedUrlIssuer(300);
    const signed = issuer.issue("invoice.pdf", 1000);
    expect(signed.expiresAt).toBe(1300);
    issuer.verify(signed, 1300);
  });

  test("expired at policy time throws", () => {
    const issuer = new SignedUrlIssuer(300);
    const signed = issuer.issue("invoice.pdf", 1000);
    expect(() => issuer.verify(signed, 1301)).toThrow("URL_EXPIRED");
  });

  test("rejects non-positive ttl", () => {
    expect(() => new SignedUrlIssuer(0)).toThrow("TTL_INVALID");
  });
});

describe("AttachmentError", () => {
  test("carries code", () => {
    const err = new AttachmentError("URL_EXPIRED", "expired");
    expect(err.code).toBe("URL_EXPIRED");
  });
});
