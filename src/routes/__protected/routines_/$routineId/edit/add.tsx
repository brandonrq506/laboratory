import { useNavigateBack } from "@/hooks/use-navigate-back";

import { AddRoutineItemsDialog } from "@/features/routines/components/add-routine-items-dialog";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils/get-page-title";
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
