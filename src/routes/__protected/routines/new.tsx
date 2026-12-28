import { useNavigateBack } from "@/hooks/use-navigate-back";

import { CreateRoutineForm } from "@/features/routines/components/create-routine-form";
import { Modal } from "@/components/core/modal/modal";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils/get-page-title";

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
