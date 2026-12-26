import type { ActivityWithCategory } from "@/features/activities/types/activity";
import { AddableOption } from "./addable-option";
import type { TaskPlacement } from "../types/task";
import { useCreateScheduledTask } from "../api/tanstack/use-create-scheduled-task";

interface Props {
  activity: ActivityWithCategory;
  pickedSeconds?: number;
  placement: TaskPlacement;
}

export const ActivityOption = ({
  activity,
  pickedSeconds,
  placement,
}: Props) => {
  const { mutate, reset, status } = useCreateScheduledTask();

  return (
    <AddableOption
      activity={activity}
      name={activity.name}
      onAdd={(expectedSeconds) =>
        mutate({ activity, expectedSeconds, ...placement })
      }
      pickedSeconds={pickedSeconds}
      reset={reset}
      status={status}
    />
  );
};
