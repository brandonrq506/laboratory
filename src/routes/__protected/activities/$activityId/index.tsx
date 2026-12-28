import { useNavigateBack } from "@/hooks/use-navigate-back";

import { Modal } from "@/components/core/modal/modal";
import { SectionUnderConstruction } from "@/components/layout/section-under-construction";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/__protected/activities/$activityId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigateBack = useNavigateBack({ fallback: "/activities" });

  return (
    <Modal isOpen={true} onClose={navigateBack}>
      <SectionUnderConstruction />
    </Modal>
  );
}
