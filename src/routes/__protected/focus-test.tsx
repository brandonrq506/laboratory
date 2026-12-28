import { FocusTest } from "@/features/focus-test/components/focus-test";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils";
import { stopFocusTest } from "@/features/focus-test/utils/focus-test-store";

export const Route = createFileRoute("/__protected/focus-test")({
  head: () => ({ meta: [{ title: getPageTitle("Focus screen test") }] }),
  onLeave: stopFocusTest,
  component: FocusTest,
});
