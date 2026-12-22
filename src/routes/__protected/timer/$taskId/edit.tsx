import { useNavigateBack } from "@/hooks";
import { useSuspenseQuery } from "@tanstack/react-query";

import {
  EditInProgressTaskForm,
  EditScheduledTaskForm,
} from "@/features/tasks/components";
import { EditCompletedTaskForm } from "@/features/tasks/components/edit-completed-task-form";
import { Modal } from "@/components/core";
import { createFileRoute } from "@tanstack/react-router";
import { taskByIdQueryOptions } from "@/features/tasks/api/queries";

import { TASK_STATUS } from "@/features/tasks/types/task-status";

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
