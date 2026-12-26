import { useNavigateBack } from "@/hooks";

import { AddRoutineItemsDialog } from "@/features/routines/components";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils";
import { validateAddTasksSearch } from "@/features/tasks/utils/validate-add-tasks-search";

export const Route = createFileRoute(
  "/__protected/routines_/$routineId/edit/add",
)({
  staticData: { modal: true },
  validateSearch: validateAddTasksSearch,
  head: () => ({ meta: [{ title: getPageTitle("Add Routine Items") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  const { newActivity } = Route.useSearch();
  const { routineId } = Route.useParams();
  const navigateBack = useNavigateBack({
    fallback: "/routines/$routineId/edit",
  });

  return (
    <AddRoutineItemsDialog
      newActivityName={newActivity}
      onClose={navigateBack}
      routineId={routineId}
    />
  );
}
