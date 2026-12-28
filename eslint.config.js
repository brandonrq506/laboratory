import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";
import pluginQuery from "@tanstack/eslint-plugin-query";
import testingLibrary from "eslint-plugin-testing-library";
import eslintConfigPrettier from "eslint-config-prettier";
import pluginReactHooks from "eslint-plugin-react-hooks";
import { reactRefresh } from "eslint-plugin-react-refresh";
import pluginRouter from "@tanstack/eslint-plugin-router";

const CLASS_NAMES_USE_CLSX = {
  selector:
    "JSXAttribute[name.name=/[cC]lassName$/] TemplateLiteral[expressions.length>0]",
  message: "Build conditional class names with clsx.",
};

const LIBRARIES_AND_SHARED_CODE_COME_FIRST = [
  {
    selector: "ClassDeclaration, ClassExpression",
    message:
      "Use a component, a hook or a function. Keep server state in TanStack Query.",
  },
  {
    selector:
      "AssignmentExpression[right.type='CallExpression'][right.callee.property.name='then']",
    message:
      "Give the mutations a shared `scope`, so TanStack Query sends them in order.",
  },
  {
    selector:
      ":matches(Literal[value=/^Arrow(Up|Down)$/], Property[key.name=/^Arrow(Up|Down)$/])",
    message:
      "Headless UI handles arrow keys. Use one of its components, such as Combobox or Menu.",
  },
  {
    selector:
      "ConditionalExpression[test.operator=/^[!=]==$/][test.right.value=1]:matches([consequent.raw=/^[\"']/], [alternate.raw=/^[\"']/], [consequent.type='TemplateLiteral'], [alternate.type='TemplateLiteral'])",
    message:
      "Choose between singular and plural in one shared helper in src/utils.",
  },
];

const NO_BARREL_FILES = {
  selector:
    ":matches(ExportNamedDeclaration, ExportAllDeclaration)[source.value=/^(\\.|@\\/)/], ExportNamedDeclaration:not([source])[specifiers.length>0]",
  message:
    "Export a thing where it is defined, and import it from there. A file that re-exports others makes every importer load all of them.",
};

const RESTRICTED_IN_TESTS_TOO = [CLASS_NAMES_USE_CLSX, NO_BARREL_FILES];

const ALWAYS_RESTRICTED = [
  ...RESTRICTED_IN_TESTS_TOO,
  ...LIBRARIES_AND_SHARED_CODE_COME_FIRST,
];

const OPTIMISTIC_CHANGES_COME_FROM_THE_HELPER = {
  selector: "Property[key.name='onMutate']",
  message:
    "Use optimisticMutation from @/utils/tanstack/helpers/optimistic-mutation. It undoes a failed change and keeps the others.",
};

const HOOKS_WITH_THEIR_OWN_UNDO_CODE = [
  "src/features/day-windows/api/tanstack/use-update-day-window.ts",
  "src/features/routines/api/tanstack/use-delete-routine-item.ts",
  "src/features/routines/api/tanstack/use-hide-routine.ts",
  "src/features/routines/api/tanstack/use-unhide-routine.ts",
  "src/features/user-preferences/api/tanstack/use-update-user-preference.ts",
];

const TASK_REFRESHES_WAIT_FOR_PENDING_CHANGES = {
  selector: "CallExpression[callee.property.name='invalidateQueries']",
  message:
    "Use invalidateQueries from @/utils/tanstack/helpers/invalidate-queries. It waits for the changes that are still being saved.",
};

/** @type {import('eslint').Linter.Config[]} */
export default [
  ...pluginRouter.configs["flat/recommended"],
  ...pluginQuery.configs["flat/recommended-strict"],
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
      "no-restricted-syntax": ["error", ...RESTRICTED_IN_TESTS_TOO],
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
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@heroicons/react/*"],
              importNames: ["SlashIcon"],
              message:
                "Use OfflineIcon from @/components/core/network/offline-icon.",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        ...ALWAYS_RESTRICTED,
        OPTIMISTIC_CHANGES_COME_FROM_THE_HELPER,
      ],
    },
  },
  {
    files: [
      "src/utils/tanstack/helpers/optimistic-mutation.ts",
      ...HOOKS_WITH_THEIR_OWN_UNDO_CODE,
    ],
    rules: {
      "no-restricted-syntax": ["error", ...ALWAYS_RESTRICTED],
    },
  },
  {
    files: [
      "src/features/tasks/**/*.{ts,tsx}",
      "src/features/routines/api/tanstack/use-apply-routine.ts",
    ],
    ignores: ["**/__tests__/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...ALWAYS_RESTRICTED,
        OPTIMISTIC_CHANGES_COME_FROM_THE_HELPER,
        TASK_REFRESHES_WAIT_FOR_PENDING_CHANGES,
      ],
    },
  },
  {
    files: ["src/components/core/network/offline-icon.tsx"],
    rules: {
      "no-restricted-imports": "off",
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
