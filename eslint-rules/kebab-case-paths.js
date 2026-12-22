/**
 * Requires kebab-case file and folder names under `src`. TanStack Router builds
 * URLs from the names in `src/routes`, so only its `-` prefixed folders are checked.
 */
import path from "node:path";

const KEBAB_CASE = /^-?[a-z0-9]+(-[a-z0-9]+)*$/;
const TEST_FOLDER = "__tests__";

const getCheckedSegments = (segments) => {
  if (segments[0] !== "routes") return segments;

  const colocatedFolder = segments.findIndex((s) => s.startsWith("-"));
  return colocatedFolder === -1 ? [] : segments.slice(colocatedFolder);
};

export const kebabCasePaths = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: { rename: 'Rename "{{name}}" to kebab-case.' },
  },
  create: (context) => ({
    Program: (node) => {
      const src = path.join(context.cwd, "src");
      const segments = path.relative(src, context.filename).split(path.sep);

      getCheckedSegments(segments)
        .map((segment) => segment.split(".")[0])
        .filter((name) => name !== TEST_FOLDER && !KEBAB_CASE.test(name))
        .forEach((name) =>
          context.report({ node, messageId: "rename", data: { name } }),
        );
    },
  }),
};
