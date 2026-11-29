import { describe, expect, test } from "bun:test";
import { resolveAssetBundle } from "../src/asset-bundles.ts";

describe("W5.9 asset bundles", () => {
  test("bundle resolves dependency order", () => {
    const resolved = resolveAssetBundle("web.app", {
      "web.core": {
        name: "web.core",
        assets: [{ path: "core.js", content: "console.log('core');" }],
      },
      "web.app": {
        name: "web.app",
        dependsOn: ["web.core"],
        assets: [{ path: "app.js", content: "console.log('app');" }],
      },
    });

    expect(resolved.orderedAssets.map((a) => a.path)).toEqual([
      "core.js",
      "app.js",
    ]);
  });

  test("cache busting hash changes on asset change", () => {
    const v1 = resolveAssetBundle("web.core", {
      "web.core": {
        name: "web.core",
        assets: [{ path: "core.js", content: "const v = 1;" }],
      },
    });
    const v2 = resolveAssetBundle("web.core", {
      "web.core": {
        name: "web.core",
        assets: [{ path: "core.js", content: "const v = 2;" }],
      },
    });

    expect(v1.hash).not.toBe(v2.hash);
  });
});
