import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useSuspenseQuery } from "@tanstack/react-query";

import { EditScheduledTaskForm } from "@/features/tasks/components/edit-scheduled-task-form";
import { Modal } from "@/components/core/modal/modal";
import { createFileRoute } from "@tanstack/react-router";
import { taskByIdQueryOptions } from "@/features/tasks/api/queries";

import { TASK_STATUS } from "@/features/tasks/types/task";

export const Route = createFileRoute("/__protected/scheduled/$taskId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { taskId } = Route.useParams();
  const { data } = useSuspenseQuery(taskByIdQueryOptions(taskId));
  const navigateBack = useNavigateBack({ fallback: "/scheduled" });

  if (data.status !== TASK_STATUS.SCHEDULED) return null;

  return (
    <Modal isOpen={true} onClose={navigateBack}>
      <EditScheduledTaskForm task={data} fallbackNavigation="/scheduled" />
    </Modal>
  );
}
