/**
 * The Expected Time in the form of a Task that can switch Activity. It follows the Activity picked
 * there: another Activity starts at its Usual Duration, and the Task's own one at the time the Task
 * has.
 */
import { useController, useFormContext, useWatch } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";

import type { BaseTaskAPI } from "../types/task";
import type { Option } from "@/types/core/option";
import type { TaskActivityFormValues } from "../types/task-form";
import { activityListQueryOptions } from "@/features/activities/api/queries";

export const useExpectedTimeFormField = (task: BaseTaskAPI) => {
  const { control, getValues, resetField } =
    useFormContext<TaskActivityFormValues>();
  const { data: activities = [] } = useQuery(activityListQueryOptions());
  const { field } = useController({ control, name: "expected_seconds" });
  const pickedActivity = useWatch({ control, name: "activity" });

  const findActivity = (option: Option | null) =>
    [task.activity, ...activities].find(({ id }) => id === option?.value);

  const followActivity = () => {
    const activity = findActivity(getValues("activity"));
    if (!activity || activity.id === pickedActivity?.value) return;

    resetField("expected_seconds", {
      defaultValue:
        activity.id === task.activity.id
          ? task.expected_seconds
          : activity.exp_seconds,
    });
  };

  return {
    activity: findActivity(pickedActivity),
    changeExpectedTime: field.onChange,
    expectedSeconds: field.value,
    followActivity,
  };
};
