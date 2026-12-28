import { useNavigateBack } from "@/hooks/use-navigate-back";

import { AddTasksDialog } from "@/features/tasks/components/add-tasks-dialog";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils/get-page-title";
import { validateAddTasksSearch } from "@/features/tasks/utils/validate-add-tasks-search";

export const Route = createFileRoute("/__protected/scheduled/add")({
  validateSearch: validateAddTasksSearch,
  head: () => ({ meta: [{ title: getPageTitle("Add Tasks") }] }),
  staticData: { modal: true },
  component: RouteComponent,
});

function RouteComponent() {
  const { date, newActivity } = Route.useSearch();
  const navigateBack = useNavigateBack({ fallback: "/scheduled" });

  return (
    <AddTasksDialog
      date={date}
      newActivityName={newActivity}
      onClose={navigateBack}
    />
  );
}
