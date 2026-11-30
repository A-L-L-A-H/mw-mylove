import { describe, expect, test } from "bun:test";
import { ESLint } from "eslint";

const eslint = new ESLint({
  overrideConfigFile: "eslint.config.mjs",
  overrideConfig: [
    {
      files: ["**/*.ts"],
      languageOptions: {
        parserOptions: {
          projectService: {
            allowDefaultProject: [
              "packages/ui/src/index.ts",
              "packages/portal/src/index.ts",
            ],
          },
        },
      },
      rules: { "import-x/no-unresolved": "off" },
    },
  ],
});

async function hasBoundaryError(
  source: string,
  filePath: string,
): Promise<boolean> {
  const results = await eslint.lintText(`import { x } from '${source}'`, {
    filePath,
  });
  const first = results[0];
  if (!first) return false;
  return first.messages.some(
    (message) => message.ruleId === "mw-boundaries/import-boundaries",
  );
}

describe("Package boundaries lint rule", () => {
  const timeout = 20_000;

  test(
    "rejects kernel import from addon",
    async () => {
      expect(
        await hasBoundaryError("@mw/auth", "packages/ui/src/index.ts"),
      ).toBe(true);
    },
    timeout,
  );

  test(
    "passes on kernel source importing kernel",
    async () => {
      expect(
        await hasBoundaryError("@mw/auth", "packages/portal/src/index.ts"),
      ).toBe(false);
    },
    timeout,
  );
});
