import { useNavigateBack } from "@/hooks";
import { useSuspenseQuery } from "@tanstack/react-query";

import { EditActivityForm } from "@/features/activities/components";
import { ResponsiveDialog } from "@/components/core";
import { activityByIdQueryOptions } from "@/features/activities/api/queries";
import { convertSecondsToHHandMM } from "@/features/activities/utils/convert-seconds-to-hh-and-mm";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/__protected/activities/$activityId/edit",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { activityId } = Route.useParams();
  const navigateBack = useNavigateBack({ fallback: "/activities" });
  const { data } = useSuspenseQuery(activityByIdQueryOptions(activityId));

  const expected_time = convertSecondsToHHandMM(data.exp_seconds);

  return (
    <ResponsiveDialog
      fitsContentOnComputer
      hasHeader
      onClose={navigateBack}
      title="Edit Activity">
      <EditActivityForm
        activityId={activityId}
        initialValues={{
          exp_time_hours: expected_time.hours,
          exp_time_minutes: expected_time.minutes,
          display_name: data.display_name,
          category_id: { value: data.category.id, label: data.category.name },
        }}
      />
    </ResponsiveDialog>
  );
}
