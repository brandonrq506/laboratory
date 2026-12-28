import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useSuspenseQuery } from "@tanstack/react-query";

import { DeleteActivityDialog } from "@/features/activities/components/delete-activity-dialog";
import { activityByIdQueryOptions } from "@/features/activities/api/queries";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/__protected/activities/$activityId/delete",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { activityId } = Route.useParams();
  const navigateBack = useNavigateBack({ fallback: "/activities" });
  const { data } = useSuspenseQuery(activityByIdQueryOptions(activityId));

  return (
    <DeleteActivityDialog
      isOpen={true}
      onClose={navigateBack}
      activity={data}
    />
  );
}
