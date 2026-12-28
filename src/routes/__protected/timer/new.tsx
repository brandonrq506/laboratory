import { useNavigateBack } from "@/hooks/use-navigate-back";

import { CreateTaskForm } from "@/features/tasks/components/create-task-form";
import { Modal } from "@/components/core/modal/modal";
import { createFileRoute } from "@tanstack/react-router";
import { getNewTaskDefaultTimes } from "@/utils/get-new-task-default-times";
import { getPageTitle } from "@/utils/get-page-title";
import { getToday } from "@/utils/get-today";

export const Route = createFileRoute("/__protected/timer/new")({
  head: () => ({ meta: [{ title: getPageTitle("New Completed Task") }] }),
  staticData: { modal: true },
  component: RouteComponent,
});

function RouteComponent() {
  const navigateBack = useNavigateBack({ fallback: "/timer" });

  return (
    <div>
      <Modal isOpen={true} onClose={navigateBack}>
        <CreateTaskForm
          date={getToday()}
          defaultTime={getNewTaskDefaultTimes()}
          onClose={navigateBack}
        />
      </Modal>
    </div>
  );
}
