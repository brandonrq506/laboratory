import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";
import pluginQuery from "@tanstack/eslint-plugin-query";
import testingLibrary from "eslint-plugin-testing-library";
import eslintConfigPrettier from "eslint-config-prettier";
import pluginReactHooks from "eslint-plugin-react-hooks";
import { reactRefresh } from "eslint-plugin-react-refresh";
import pluginRouter from "@tanstack/eslint-plugin-router";
import { kebabCasePaths } from "./eslint-rules/kebab-case-paths.js";

/** @type {import('eslint').Linter.Config[]} */
export default [
  ...pluginRouter.configs["flat/recommended"],
  ...pluginQuery.configs["flat/recommended"],
  reactRefresh.configs.vite(),
  {
    files: ["**/*.spec.{ts,tsx}", "**/*.test.{ts,tsx}"],
    ...testingLibrary.configs["flat/react"],
  },
  {
    plugins: {
      "react-hooks": pluginReactHooks,
    },
  },
  {
    ignores: ["dist", "eslint.config.js", "html/**"],
  },
  {
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    rules: {
      "sort-imports": ["error", { allowSeparatedGroups: true }],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { fixStyle: "inline-type-imports" },
      ],
      "array-callback-return": "error",
      complexity: "warn",
      "default-case": "error",
      "default-case-last": "error",
      "default-param-last": "error",
      "dot-notation": "error",
      eqeqeq: "error",
      "logical-assignment-operators": "error",
      "line-comment-position": "error",
      "max-depth": "error",
      "max-lines": [
        "error",
        { max: 170, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { skipBlankLines: true, skipComments: true },
      ],
      "multiline-comment-style": ["error", "bare-block"],
      "no-await-in-loop": "error",
      "no-alert": "error",
      "no-duplicate-imports": "error",
      "no-else-return": "error",
      "no-implicit-coercion": "error",
      "no-lonely-if": "error",
      "no-magic-numbers": ["error", { ignore: [-1, 0, 1] }],
      "no-multi-assign": "error",
      "no-negated-condition": "error",
      "no-nested-ternary": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "JSXAttribute[name.name=/[cC]lassName$/] TemplateLiteral[expressions.length>0]",
          message: "Build conditional class names with clsx.",
        },
      ],
      "no-return-assign": ["error", "always"],
      "no-self-compare": "error",
      "no-template-curly-in-string": "error",
      "no-throw-literal": "error",
      "no-undef-init": "error",
      "no-unmodified-loop-condition": "error",
      "no-unneeded-ternary": "error",
      "no-unreachable-loop": "error",
      "no-use-before-define": "error",
      "no-useless-computed-key": "error",
      "no-useless-concat": "error",
      "no-useless-return": "error",
      "no-var": "error",
      "react-hooks/hooks": "error",
      "object-shorthand": "error",
      "prefer-arrow-callback": "error",
      "prefer-const": "error",
      "prefer-promise-reject-errors": "error",
      "prefer-rest-params": "error",
      "prefer-template": "error",
      "require-await": "error",
      yoda: "error",
      ...pluginReactHooks.configs.recommended.rules,
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/routeTree.gen.ts"],
    plugins: { local: { rules: { "kebab-case-paths": kebabCasePaths } } },
    rules: { "local/kebab-case-paths": "error" },
  },
  {
    files: ["src/**/*.tsx"],
    rules: {
      "max-lines-per-function": [
        "error",
        { max: 150, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/test/**", "**/__tests__/**", "**/*.spec.{ts,tsx}"],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/no-unsafe-argument": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
    },
  },
  {
    files: ["tailwind.config.js"],
    rules: {
      "no-restricted-exports": "off",
    },
  },
  {
    files: ["**/*.spec.{tsx,ts}"],
    rules: {
      "max-lines-per-function": [
        "error",
        { max: 150, skipBlankLines: true, skipComments: true },
      ],
      "no-magic-numbers": "off",
    },
  },
  {
    files: ["src/routes/**/*.tsx"],
    rules: {
      "no-use-before-define": "off",
      "react-refresh/only-export-components": "off",
    },
  },
];
