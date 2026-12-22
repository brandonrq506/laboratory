import { useNavigateBack } from "@/hooks";

import { CreateRoutineForm } from "@/features/routines/components/create-routine-form";
import { Modal } from "@/components/core";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils";

export const Route = createFileRoute("/__protected/routines/new")({
  head: () => ({ meta: [{ title: getPageTitle("New Routine") }] }),
  staticData: { modal: true },
  component: RouteComponent,
});

function RouteComponent() {
  const navigateBack = useNavigateBack({ fallback: "/routines" });

  return (
    <Modal isOpen={true} onClose={navigateBack}>
      <CreateRoutineForm />
    </Modal>
  );
}
