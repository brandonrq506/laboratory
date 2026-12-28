/**
 * The Activity picked in the form of a Task, and the Expected Time that comes with it: another
 * Activity starts at its Usual Duration, and the Task's own one at the time the Task has.
 */
import { useQuery } from "@tanstack/react-query";

import type { BaseTaskAPI } from "../types/task";
import type { Option } from "@/types/core/option";
import { activityListQueryOptions } from "@/features/activities/api/queries";

interface Props {
  pickedOption: Option | null;
  resetExpectedTime: (seconds: number) => void;
  task: BaseTaskAPI;
}

export const usePickedActivity = ({
  pickedOption,
  resetExpectedTime,
  task,
}: Props) => {
  const { data: activities = [] } = useQuery(activityListQueryOptions());

  const findActivity = (option: Option | null) =>
    [task.activity, ...activities].find(({ id }) => id === option?.value);

  const followActivity = (newOption: Option | null) => {
    const activity = findActivity(newOption);
    if (!activity || activity.id === pickedOption?.value) return;

    resetExpectedTime(
      activity.id === task.activity.id
        ? task.expected_seconds
        : activity.exp_seconds,
    );
  };

  return { followActivity, pickedActivity: findActivity(pickedOption) };
};
