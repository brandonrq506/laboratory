/// <reference types="vitest" />

import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

const domTestFiles = [
  "src/components/**/*.{test,spec}.tsx",
  "src/hooks/**/*.{test,spec}.ts",
  "src/features/user-preferences/components/**/*.{test,spec}.tsx",
  "src/features/user-preferences/utils/__tests__/local-storage.{test,spec}.ts",
  "src/features/user-preferences/utils/__tests__/apply-resolved-theme.{test,spec}.ts",
];

const nodeTestFiles = ["src/**/{utils,-utils}/**/*.{test,spec}.ts"];

const sameOriginApiUrl = "http://localhost:3000";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tanstackRouter({
      autoCodeSplitting: true,
      quoteStyle: "double",
      semicolons: true,
    }),
    react(),
    tailwindcss(),
  ],
  test: {
    env: { VITE_API_URL: sameOriginApiUrl },
    environmentOptions: { jsdom: { url: sameOriginApiUrl } },
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          globals: true,
          environment: "node",
          include: nodeTestFiles,
          exclude: domTestFiles,
        },
      },
      {
        extends: true,
        test: {
          name: "jsdom",
          globals: true,
          environment: "jsdom",
          include: domTestFiles,
          setupFiles: ["./src/test/setup-dom.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "msw",
          globals: true,
          environment: "jsdom",
          include: ["src/**/*.{test,spec}.{ts,tsx}"],
          exclude: [...domTestFiles, ...nodeTestFiles],
          setupFiles: ["./src/test/setup.ts"],
        },
      },
    ],
    coverage: {
      provider: "istanbul",
      reporter: ["text", "html", "clover", "json"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/test/**",
        "src/main.tsx",
        "src/routeTree.gen.ts",
        "src/vite-env.d.ts",
        "src/libs/tanstack-devtools/**",
        "src/libs/**/dev-tools.tsx",
        // Route files belong to e2e; `-` prefixed folders (co-located components/utils) stay in
        "src/routes/*.{ts,tsx}",
        "src/routes/**/!(-*)/*.{ts,tsx}",
      ],
    },
  },
});
