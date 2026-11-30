import { createHash } from "node:crypto";

export interface AssetEntry {
  readonly path: string;
  readonly content: string;
}

export interface AssetBundleDefinition {
  readonly name: string;
  readonly dependsOn?: readonly string[];
  readonly assets: readonly AssetEntry[];
}

export interface ResolvedAssetBundle {
  readonly name: string;
  readonly orderedAssets: readonly AssetEntry[];
  readonly hash: string;
}

export function resolveAssetBundle(
  targetName: string,
  bundles: Readonly<Record<string, AssetBundleDefinition>>,
): ResolvedAssetBundle {
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const orderedAssets: AssetEntry[] = [];

  function visit(name: string): void {
    if (visited.has(name)) return;
    if (visiting.has(name)) {
      throw new Error(`ASSET_BUNDLE_CYCLE: cycle detected at '${name}'`);
    }
    const bundle = bundles[name];
    if (!bundle) {
      throw new Error(`ASSET_BUNDLE_MISSING: '${name}' not found`);
    }

    visiting.add(name);
    for (const dep of bundle.dependsOn ?? []) {
      visit(dep);
    }
    visiting.delete(name);
    visited.add(name);

    for (const asset of bundle.assets) {
      orderedAssets.push(asset);
    }
  }

  visit(targetName);

  const hasher = createHash("sha256");
  for (const asset of orderedAssets) {
    hasher.update(asset.path);
    hasher.update("\0");
    hasher.update(asset.content);
    hasher.update("\0");
  }

  return {
    name: targetName,
    orderedAssets,
    hash: hasher.digest("hex").slice(0, 16),
  };
}
