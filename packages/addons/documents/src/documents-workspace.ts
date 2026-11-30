import { createHash } from "node:crypto";

export type DocumentsWorkspaceErrorCode =
  | "INVALID_FOLDER_NAME"
  | "FOLDER_NOT_FOUND"
  | "INVALID_CHECKSUM"
  | "VERSION_MISMATCH";

export class DocumentsWorkspaceError extends Error {
  readonly code: DocumentsWorkspaceErrorCode;

  constructor(code: DocumentsWorkspaceErrorCode, message: string) {
    super(message);
    this.name = "DocumentsWorkspaceError";
    this.code = code;
  }
}

export interface DocumentFolder {
  readonly id: string;
  readonly name: string;
  readonly parentId?: string;
  readonly accessRights: readonly string[];
}

export interface DocumentVersion {
  readonly id: string;
  readonly documentId: string;
  readonly content: string;
  readonly checksum: string;
  readonly version: number;
}

export function createFolder(
  folders: readonly DocumentFolder[],
  input: {
    id: string;
    name: string;
    parentId?: string;
  },
): DocumentFolder {
  if (!input.name.trim()) {
    throw new DocumentsWorkspaceError(
      "INVALID_FOLDER_NAME",
      "Folder name cannot be empty",
    );
  }

  let inheritedAccessRights: readonly string[] = ["read"];

  if (input.parentId) {
    const parent = folders.find((f) => f.id === input.parentId);
    if (!parent) {
      throw new DocumentsWorkspaceError(
        "FOLDER_NOT_FOUND",
        `Parent folder ${input.parentId} not found`,
      );
    }
    inheritedAccessRights = parent.accessRights;
  }

  return {
    id: input.id,
    name: input.name,
    parentId: input.parentId,
    accessRights: inheritedAccessRights,
  };
}

export function createVersion(
  versions: readonly DocumentVersion[],
  input: {
    id: string;
    documentId: string;
    content: string;
    version: number;
  },
): DocumentVersion {
  if (!Number.isInteger(input.version) || input.version < 1) {
    throw new DocumentsWorkspaceError(
      "VERSION_MISMATCH",
      "Version must be a positive integer",
    );
  }

  const checksum = createHash("sha256")
    .update(input.content, "utf8")
    .digest("hex");

  if (!checksum || checksum.length !== 64) {
    throw new DocumentsWorkspaceError(
      "INVALID_CHECKSUM",
      "Failed to compute valid checksum",
    );
  }

  const existingVersion = versions.find(
    (v) => v.documentId === input.documentId && v.version === input.version,
  );
  if (existingVersion) {
    throw new DocumentsWorkspaceError(
      "VERSION_MISMATCH",
      `Version ${String(input.version)} already exists for document ${input.documentId}`,
    );
  }

  return {
    id: input.id,
    documentId: input.documentId,
    content: input.content,
    checksum,
    version: input.version,
  };
}
