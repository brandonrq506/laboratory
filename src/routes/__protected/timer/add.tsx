import { useNavigateBack } from "@/hooks";

import { AddTasksDialog } from "@/features/tasks/components/add-tasks-dialog";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils";
import { validateAddTasksSearch } from "@/features/tasks/utils/validate-add-tasks-search";

export const Route = createFileRoute("/__protected/timer/add")({
  validateSearch: validateAddTasksSearch,
  head: () => ({ meta: [{ title: getPageTitle("Add Tasks") }] }),
  staticData: { modal: true },
  component: RouteComponent,
});

function RouteComponent() {
  const { insertMode, newActivity } = Route.useSearch();
  const navigateBack = useNavigateBack({ fallback: "/timer" });

  return (
    <AddTasksDialog
      insertMode={insertMode}
      newActivityName={newActivity}
      onClose={navigateBack}
    />
  );
}
