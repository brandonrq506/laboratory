import { useNavigate } from "@tanstack/react-router";
import { useUpdateActivity } from "../api/tanstack/use-update-activity";

import { ActivityForm } from "./activity-form";
import type { ActivityFormValues } from "../types/activity-form";

import { ACTIVITY } from "@/constants/entities";
import { UPDATE } from "@/constants/actions";
import { hhmmToSeconds } from "../utils/hhmm-to-seconds";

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
        exp_seconds: hhmmToSeconds({
          hours: values.exp_time_hours,
          minutes: values.exp_time_minutes,
        }),
        category_id: values.category_id.value,
        max_seconds: hhmmToSeconds({
          hours: values.max_time_hours,
          minutes: values.max_time_minutes,
        }),
        display_name: values.display_name,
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
