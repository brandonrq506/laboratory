import { useNavigate } from "@tanstack/react-router";
import { useUpdateActivity } from "../api/tanstack/use-update-activity";

import { ActivityForm } from "./activity-form";
import type { ActivityFormValues } from "../types/activity-form";

import { ACTIVITY } from "@/constants/entities";
import { UPDATE } from "@/constants/actions";
import { getActivityTimePayload } from "../utils/activity-time";

type Props = {
  activityId: number;
  initialValues?: Partial<ActivityFormValues>;
};

export const EditActivityForm = ({ activityId, initialValues }: Props) => {
  const navigate = useNavigate();
  const { mutateAsync } = useUpdateActivity();

  const onSubmit = async (values: ActivityFormValues) => {
    if (!values.category_id) return;

    await mutateAsync({
      activityId,
      activity: {
        ...getActivityTimePayload(values),
        category_id: values.category_id.value,
        name: values.name,
      },
    });

    navigate({ to: "/activities" });
  };

  return (
    <ActivityForm
      submitButtonText={`${UPDATE} ${ACTIVITY}`}
      initialValues={initialValues}
      onSubmit={onSubmit}
    />
  );
};
