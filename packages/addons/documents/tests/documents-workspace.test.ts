import { describe, expect, it } from "bun:test";

import {
  createFolder,
  createVersion,
  DocumentsWorkspaceError,
} from "../src/documents-workspace";

describe("documents-workspace", () => {
  it("creates root folder with default read access", () => {
    const folder = createFolder([], { id: "f1", name: "Root" });

    expect(folder.id).toBe("f1");
    expect(folder.name).toBe("Root");
    expect(folder.parentId).toBeUndefined();
    expect(folder.accessRights).toEqual(["read"]);
  });

  it("inherits parent folder access rights", () => {
    const parent = createFolder([], {
      id: "p1",
      name: "Parent",
      parentId: undefined,
    });
    const child = createFolder([parent], {
      id: "c1",
      name: "Child",
      parentId: "p1",
    });

    expect(child.parentId).toBe("p1");
    expect(child.accessRights).toEqual(parent.accessRights);
  });

  it("rejects empty folder name", () => {
    expect(() => createFolder([], { id: "f1", name: "" })).toThrow(
      DocumentsWorkspaceError,
    );
    expect(() => createFolder([], { id: "f1", name: "   " })).toThrow(
      DocumentsWorkspaceError,
    );
  });

  it("rejects missing parent folder", () => {
    expect(() =>
      createFolder([], { id: "c1", name: "Child", parentId: "missing" }),
    ).toThrow(DocumentsWorkspaceError);
  });

  it("creates version with SHA-256 checksum", () => {
    const version = createVersion([], {
      id: "v1",
      documentId: "doc-1",
      content: "Hello world",
      version: 1,
    });

    expect(version.id).toBe("v1");
    expect(version.documentId).toBe("doc-1");
    expect(version.content).toBe("Hello world");
    expect(version.version).toBe(1);
    expect(version.checksum).toHaveLength(64);
    expect(version.checksum).toMatch(/^[a-f0-9]{64}$/);
  });

  it("produces different checksums for different content", () => {
    const v1 = createVersion([], {
      id: "v1",
      documentId: "doc-1",
      content: "Content A",
      version: 1,
    });
    const v2 = createVersion([], {
      id: "v2",
      documentId: "doc-1",
      content: "Content B",
      version: 2,
    });

    expect(v1.checksum).not.toBe(v2.checksum);
  });

  it("produces same checksum for identical content", () => {
    const v1 = createVersion([], {
      id: "v1",
      documentId: "doc-1",
      content: "Identical",
      version: 1,
    });
    const v2 = createVersion([], {
      id: "v2",
      documentId: "doc-1",
      content: "Identical",
      version: 2,
    });

    expect(v1.checksum).toBe(v2.checksum);
  });

  it("rejects duplicate version for same document", () => {
    createVersion([], {
      id: "v1",
      documentId: "doc-1",
      content: "First",
      version: 1,
    });

    expect(() =>
      createVersion(
        [
          {
            id: "v1",
            documentId: "doc-1",
            content: "First",
            checksum: "abc",
            version: 1,
          },
        ],
        { id: "v2", documentId: "doc-1", content: "Second", version: 1 },
      ),
    ).toThrow(DocumentsWorkspaceError);
  });

  it("rejects invalid version number", () => {
    expect(() =>
      createVersion([], {
        id: "v1",
        documentId: "doc-1",
        content: "X",
        version: 0,
      }),
    ).toThrow(DocumentsWorkspaceError);
    expect(() =>
      createVersion([], {
        id: "v1",
        documentId: "doc-1",
        content: "X",
        version: -1,
      }),
    ).toThrow(DocumentsWorkspaceError);
    expect(() =>
      createVersion([], {
        id: "v1",
        documentId: "doc-1",
        content: "X",
        version: 1.5,
      }),
    ).toThrow(DocumentsWorkspaceError);
  });
});
