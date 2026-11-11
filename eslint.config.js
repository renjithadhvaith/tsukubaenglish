import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

/* Nov 2026: why Prettier no longer runs INSIDE ESLint.
   `eslint-plugin-prettier` formatted every file and then built a character-by-character diff against the source.
   This code base is written with single quotes and long lines, so nearly every character differed. On
   src/arcade/games/paperart.tsx (530 KB) that diff alone ran for more than four minutes, and the CI "Lint" step
   hit its 10-minute limit before ESLint could print anything. Without it the whole project lints in about 15 s.
   Formatting is still available on request: `bun run format` (Prettier). `eslint-config-prettier` stays, so no
   ESLint rule argues with Prettier about style.
   Rules below are set so that a red lint means a real problem, not the house style:
   - `any` is used on purpose in the game files (they carry `// @ts-nocheck -- reason`), so it is not reported
   - `// @ts-nocheck` and friends are allowed only WITH a written reason
   - `a && b()` and `x ? f() : g()` as statements are the house style */
export default tseslint.config(
  {
    ignores: [
      "dist",
      ".output",
      ".vinxi",
      "node_modules",
      "coverage",
      "public",
      "audit",
      "tools",
      "drizzle",
      "src/routeTree.gen.ts",
    ],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "server-only",
              message:
                "TanStack Start does not use the Next.js `server-only` package. Rename the module to `*.server.ts` or mark it with `@tanstack/react-start/server-only`.",
            },
          ],
        },
      ],
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-nocheck": "allow-with-description",
          "ts-ignore": "allow-with-description",
          "ts-expect-error": "allow-with-description",
          minimumDescriptionLength: 10,
        },
      ],
      "@typescript-eslint/no-unused-expressions": [
        "error",
        { allowShortCircuit: true, allowTernary: true, allowTaggedTemplates: true },
      ],
      "no-irregular-whitespace": [
        "error",
        { skipStrings: true, skipComments: true, skipRegExps: true, skipTemplates: true, skipJSXText: true },
      ],
      "prefer-const": "warn",
      "no-useless-escape": "warn",
    },
  },
  {
    /* the Arcade's files export helpers next to components on purpose; hot reload is not used on them */
    files: ["src/arcade/**/*.{ts,tsx}"],
    rules: { "react-refresh/only-export-components": "off" },
  },
  eslintConfigPrettier,
);
