import { useCreateActivity } from "../api/tanstack/use-create-activity";
import { useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { ACTIVITY } from "@/constants/entities";
import { ADD } from "@/constants/actions";
import { ActivityForm } from "./activity-form";
import type { ActivityFormValues } from "../types/activity-form";
import type { ActivityWithCategory } from "../types/activity";
import { categoryListQueryOptions } from "@/features/categories/api/queries";
import { getFirstCategoryAsOption } from "@/features/categories/utils";
import { hhmmToSeconds } from "../utils/hhmm-to-seconds";

type Props = {
  initialValues?: Partial<ActivityFormValues>;
  onCreated?: (activity: ActivityWithCategory) => void;
};

export const CreateActivityForm = ({ initialValues, onCreated }: Props) => {
  const navigate = useNavigate();
  const { data: categories } = useSuspenseQuery(categoryListQueryOptions());
  const { mutateAsync } = useCreateActivity();

  const onSubmit = async (values: ActivityFormValues) => {
    if (!values.category_id) return;

    await mutateAsync(
      {
        display_name: values.display_name,
        category_id: values.category_id.value,
        exp_seconds: hhmmToSeconds({
          hours: values.exp_time_hours,
          minutes: values.exp_time_minutes,
        }),
      },
      { onSuccess: onCreated ?? (() => navigate({ to: "/activities" })) },
    );
  };

  return (
    <ActivityForm
      submitButtonText={`${ADD} ${ACTIVITY}`}
      initialValues={{
        exp_time_minutes: 30,
        category_id: getFirstCategoryAsOption(categories),
        ...initialValues,
      }}
      onSubmit={onSubmit}
    />
  );
};
