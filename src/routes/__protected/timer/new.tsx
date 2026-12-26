import { useNavigateBack } from "@/hooks";

import { getNewTaskDefaultTimes, getPageTitle, getToday } from "@/utils";
import { CreateTaskForm } from "@/features/tasks/components/create-task-form";
import { Modal } from "@/components/core";
import { createFileRoute } from "@tanstack/react-router";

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
