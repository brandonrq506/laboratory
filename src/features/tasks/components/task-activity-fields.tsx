import { useFormContext } from "react-hook-form";

import { ActivityComboBox } from "@/features/activities/components/activity-combo-box";
import type { BaseTaskAPI } from "../types/task";
import { CategoryBadge } from "@/features/categories/components/category-badge";
import { ExpectedTimeField } from "./expected-time-field";
import type { TaskActivityFormValues } from "../types/task-form";
import { hasChangingTime } from "@/features/activities/utils/has-changing-time";
import { useExpectedTimeFormField } from "../hooks/use-expected-time-form-field";

interface Props {
  task: BaseTaskAPI;
}

export const TaskActivityFields = ({ task }: Props) => {
  const { control } = useFormContext<TaskActivityFormValues>();
  const { activity, changeExpectedTime, expectedSeconds, followActivity } =
    useExpectedTimeFormField(task);

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <ActivityComboBox
          control={control}
          name="activity"
          hideLabel
          rules={{
            onChange: followActivity,
            required: "Please select an activity",
          }}
        />
        <CategoryBadge category={task.activity.category} />
      </div>

      {activity && hasChangingTime(activity) && (
        <ExpectedTimeField
          onChange={changeExpectedTime}
          options={activity.exp_seconds_options}
          seconds={expectedSeconds}
        />
      )}
    </>
  );
};
