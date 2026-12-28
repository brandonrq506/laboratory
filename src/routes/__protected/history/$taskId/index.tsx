import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useSuspenseQuery } from "@tanstack/react-query";

import { EditCompletedTaskForm } from "@/features/tasks/components/edit-completed-task-form";
import { Modal } from "@/components/core/modal/modal";
import { createFileRoute } from "@tanstack/react-router";
import { taskByIdQueryOptions } from "@/features/tasks/api/queries";

import { TASK_STATUS } from "@/features/tasks/types/task";

export const Route = createFileRoute("/__protected/history/$taskId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { taskId } = Route.useParams();
  const { data } = useSuspenseQuery(taskByIdQueryOptions(taskId));
  const navigateBack = useNavigateBack({ fallback: "/history" });

  if (data.status !== TASK_STATUS.COMPLETED) return null;

  return (
    <Modal isOpen={true} onClose={navigateBack}>
      <EditCompletedTaskForm task={data} fallbackNavigation="/history" />
    </Modal>
  );
}
