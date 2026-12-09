import config from "@mw/eslint-config";

const layerMap = {
  "@mw/auth": "kernel",
  "@mw/portal": "kernel",
  "@mw/sla": "kernel",
  "@mw/storefront": "kernel",
  "@mw/seo": "kernel",
  "@mw/ui": "addon",
  "@mw/assets": "addon",
  "@moonwitness/ui": "addon",
  "@moonwitness/assets": "addon",
  "@moonwitness/design-tokens": "addon",
  "@mw/web": "app",
  "@mw/api": "app",
};

function getLayer(specifier) {
  for (const [pkg, layer] of Object.entries(layerMap)) {
    if (specifier === pkg || specifier.startsWith(`${pkg}/`)) return layer;
  }
  return null;
}

export const importBoundaryRule = {
  meta: {
    type: "problem",
    docs: { description: "Enforce package import boundaries" },
    schema: [],
    messages: {
      forbidden:
        "Import from '{{source}}' ({{sourceLayer}}) to '{{target}}' ({{targetLayer}}) is forbidden",
    },
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        const sourceLayer = getLayer(source);
        if (!sourceLayer) return;
        const filename = context.filename.replaceAll("\\", "/");
        let targetLayer;
        let targetPkg = "";
        for (const [pkg, layer] of Object.entries(layerMap)) {
          const path = pkg.replace(
            "@mw/",
            layer === "app" ? "apps/" : "packages/",
          );
          if (filename.includes(`${path}/`)) {
            targetLayer = layer;
            targetPkg = pkg;
            break;
          }
        }
        if (!targetLayer) return;
        if (sourceLayer === "kernel" && targetLayer === "addon") {
          context.report({
            node,
            messageId: "forbidden",
            data: { source, sourceLayer, target: targetPkg, targetLayer },
          });
        }
        if (targetLayer === "app" && sourceLayer === "app") {
          context.report({
            node,
            messageId: "forbidden",
            data: { source, sourceLayer, target: targetPkg, targetLayer },
          });
        }
      },
    };
  },
};

export default [
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/dist/**",
      "**/.bun-cache/**",
      "**/*.tsbuildinfo",
      "bun.lock",
      "pnpm-lock.yaml",
      "packages/auth/**/*.js",
      // vendored plain-JS library with its own toolchain and lint config
      "packages/pixelfx/**",
    ],
  },
  ...config,
  {
    plugins: {
      "mw-boundaries": { rules: { "import-boundaries": importBoundaryRule } },
    },
    rules: { "mw-boundaries/import-boundaries": "error" },
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: process.cwd(),
      },
    },
  },
  {
    files: ["scripts/**/*.ts"],
    rules: {
      "no-console": ["error", { allow: ["error"] }],
      "unicorn/no-process-exit": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/restrict-template-expressions": "off",
      "@typescript-eslint/restrict-plus-operands": "off",
    },
  },
  {
    files: ["**/*.test.ts", "**/*.test.tsx", "apps/web/app/**/*.tsx"],
    rules: {
      "import-x/no-unresolved": "off",
      "import-x/order": "off",
      "@typescript-eslint/await-thenable": "off",
      "@typescript-eslint/confusing-void-expression": "off",
      "@typescript-eslint/no-confusing-void-expression": "off",
      "@typescript-eslint/no-dynamic-delete": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/no-base-to-string": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/restrict-template-expressions": "off",
      "unicorn/consistent-function-scoping": "off",
      "unicorn/no-useless-undefined": "off",
      "unicorn/numeric-separators-style": "off",
      "unicorn/prefer-string-raw": "off",
      "react-hooks/exhaustive-deps": "off",
      "jsx-a11y/no-static-element-interactions": "off",
      "max-len": "off",
      "max-lines": "off",
    },
  },
  {
    files: ["apps/api/src/**/*.ts"],
    rules: {
      "import-x/no-unresolved": "off",
      "import-x/order": "off",
      "no-console": ["error", { allow: ["error"] }],
      "unicorn/prefer-top-level-await": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/return-await": "off",
    },
  },
  {
    files: [
      "apps/web/**/*.ts",
      "apps/web/**/*.tsx",
      "packages/auth/src/**/*.ts",
      "packages/storefront/src/**/*.ts",
      "packages/sla/src/**/*.ts",
      "packages/seo/src/**/*.ts",
      "packages/portal/src/**/*.ts",
    ],
    rules: {
      "max-lines": "off",
      "max-len": "off",
      complexity: "off",
      "import-x/no-unresolved": "off",
      "import-x/order": "off",
      "no-console": ["error", { allow: ["error"] }],
      "@typescript-eslint/no-base-to-string": "off",
      "@typescript-eslint/no-confusing-void-expression": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/no-unnecessary-type-assertion": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/restrict-template-expressions": "off",
      "@typescript-eslint/return-await": "off",
      "prefer-template": "off",
      "unicorn/no-document-cookie": "off",
      "unicorn/numeric-separators-style": "off",
      "unicorn/no-negated-condition": "off",
      "unicorn/prefer-at": "off",
      "unicorn/prefer-code-point": "off",
      "unicorn/prefer-export-from": "off",
      "unicorn/prefer-spread": "off",
      "unicorn/prefer-string-raw": "off",
      "unicorn/prefer-string-replace-all": "off",
      "unicorn/prefer-ternary": "off",
      "unicorn/prefer-top-level-await": "off",
      "unicorn/prefer-type-error": "off",
    },
  },
  {
    files: [
      "packages/kernel/src/**/*.ts",
      "packages/kernel/tests/**/*.ts",
      "packages/orm/src/**/*.ts",
      "packages/orm/tests/**/*.ts",
      "packages/metadata/src/**/*.ts",
      "packages/metadata/tests/**/*.ts",
      "packages/modules/src/**/*.ts",
      "packages/modules/tests/**/*.ts",
      "packages/data-loader/src/**/*.ts",
      "packages/data-loader/tests/**/*.ts",
      "packages/cli/src/**/*.ts",
      "packages/cli/tests/**/*.ts",
      "packages/registry/src/**/*.ts",
      "packages/registry/tests/**/*.ts",
    ],
    rules: {
      complexity: "off",
      "max-lines": "off",
      "import-x/no-unresolved": "off",
      "import-x/order": "off",
      "@typescript-eslint/no-base-to-string": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
      "@typescript-eslint/restrict-template-expressions": "off",
      "@typescript-eslint/restrict-plus-operands": "off",
      "@typescript-eslint/no-unnecessary-type-parameters": "off",
      "@typescript-eslint/no-unnecessary-type-assertion": "off",
      "unicorn/consistent-function-scoping": "off",
      "unicorn/no-array-callback-reference": "off",
      "unicorn/prefer-set-has": "off",
      "unicorn/prefer-spread": "off",
      "unicorn/import-style": "off",
    },
  },
];
