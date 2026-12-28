import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useSuspenseQuery } from "@tanstack/react-query";

import { EditActivityForm } from "@/features/activities/components/edit-activity-form";
import { ResponsiveDialog } from "@/components/core/modal/responsive-dialog";
import { activityByIdQueryOptions } from "@/features/activities/api/queries";
import { createFileRoute } from "@tanstack/react-router";
import { getActivityTimeFormValues } from "@/features/activities/utils/activity-time";

export const Route = createFileRoute(
  "/__protected/activities/$activityId/edit",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { activityId } = Route.useParams();
  const navigateBack = useNavigateBack({ fallback: "/activities" });
  const { data } = useSuspenseQuery(activityByIdQueryOptions(activityId));

  return (
    <ResponsiveDialog
      fitsContentOnComputer
      hasHeader
      onClose={navigateBack}
      title="Edit Activity">
      <EditActivityForm
        activityId={activityId}
        initialValues={{
          ...getActivityTimeFormValues(data),
          name: data.name,
          category_id: { value: data.category.id, label: data.category.name },
        }}
      />
    </ResponsiveDialog>
  );
}
