import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useSuspenseQuery } from "@tanstack/react-query";

import { EditCompletedTaskForm } from "@/features/tasks/components/edit-completed-task-form";
import { EditInProgressTaskForm } from "@/features/tasks/components/edit-in-progress-task-form";
import { EditScheduledTaskForm } from "@/features/tasks/components/edit-scheduled-task-form";
import { Modal } from "@/components/core/modal/modal";
import { createFileRoute } from "@tanstack/react-router";
import { taskByIdQueryOptions } from "@/features/tasks/api/queries";

import { TASK_STATUS } from "@/features/tasks/types/task";

export const Route = createFileRoute("/__protected/timer/$taskId/edit")({
  component: RouteComponent,
});

function RouteComponent() {
  const { taskId } = Route.useParams();
  const navigateBack = useNavigateBack({ fallback: "/timer" });
  const { data } = useSuspenseQuery(taskByIdQueryOptions(taskId));

  if (data.status === TASK_STATUS.SCHEDULED)
    return (
      <Modal isOpen={true} onClose={navigateBack}>
        <EditScheduledTaskForm task={data} fallbackNavigation="/timer" />
      </Modal>
    );

  if (data.status === TASK_STATUS.IN_PROGRESS) {
    return (
      <Modal isOpen={true} onClose={navigateBack}>
        <EditInProgressTaskForm task={data} />
      </Modal>
    );
  }

  return (
    <Modal isOpen={true} onClose={navigateBack}>
      <EditCompletedTaskForm task={data} fallbackNavigation="/timer" />
    </Modal>
  );
}
