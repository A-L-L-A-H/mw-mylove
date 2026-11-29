import { createHash } from "node:crypto";

export interface RegistryIdentityInput {
  database_id: string;
  runtime_build_id: string;
  schema_revision: number;
  installed_addon_set_hash: string;
  addon_code_digest: string;
  metadata_generation: number;
}

export interface RegistryIdentity extends RegistryIdentityInput {
  readonly components: readonly string[];
  readonly digest: string;
}

export function buildRegistryIdentity(
  input: RegistryIdentityInput,
): RegistryIdentity {
  const components = [
    input.database_id,
    input.runtime_build_id,
    String(input.schema_revision),
    input.installed_addon_set_hash,
    input.addon_code_digest,
    String(input.metadata_generation),
  ];
  const digest = createHash("sha256")
    .update(components.join("\u0000"))
    .digest("hex");
  return { ...input, components, digest };
}
