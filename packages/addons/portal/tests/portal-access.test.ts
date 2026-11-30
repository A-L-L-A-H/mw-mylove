import { describe, expect, it } from "bun:test";

import {
  PortalAccessError,
  issuePortalToken,
  listVisibleDocuments,
  verifyPortalToken,
  type PortalDocument,
} from "../src/portal-access";

const SECRET = "portal-secret";

const documents: readonly PortalDocument[] = [
  { id: "doc-1", ownerId: "user-1", title: "Invoice 1", body: "Own invoice" },
  { id: "doc-2", ownerId: "user-2", title: "Invoice 2", body: "Other invoice" },
];

describe("portal-access", () => {
  it("shows portal users only their own documents", () => {
    const token = issuePortalToken("user-1", SECRET, 60);
    const visible = listVisibleDocuments(documents, token, SECRET);

    expect(visible.map((document) => document.id)).toEqual(["doc-1"]);
  });

  it("rejects expired signed tokens", () => {
    const now = Date.UTC(2026, 0, 1);
    const token = issuePortalToken("user-1", SECRET, 30, now);

    expect(() => verifyPortalToken(token, SECRET, now + 30_000)).toThrow(
      PortalAccessError,
    );
  });

  it("accepts a signed token before expiry", () => {
    const now = Date.UTC(2026, 0, 1);
    const token = issuePortalToken("user-1", SECRET, 30, now);

    expect(verifyPortalToken(token, SECRET, now + 29_000).userId).toBe(
      "user-1",
    );
  });

  it("rejects a token with an invalid signature", () => {
    const token = issuePortalToken("user-1", SECRET, 60);

    expect(() => verifyPortalToken(`${token}x`, "other-secret")).toThrow(
      PortalAccessError,
    );
  });

  it("rejects a malformed token", () => {
    expect(() => verifyPortalToken("not-a-token", SECRET)).toThrow(
      PortalAccessError,
    );
  });

  it("rejects an invalid token TTL", () => {
    expect(() => issuePortalToken("user-1", SECRET, 0)).toThrow(
      PortalAccessError,
    );
  });
});
