import type { ActivityWithCategory } from "@/features/activities/types/activity";
import { AddableOption } from "./addable-option";
import type { TaskPlacement } from "../types/task";
import { getColorByName } from "@/features/colors/utils/get-color-by-name";
import { useCreateScheduledTask } from "../api/tanstack/use-create-scheduled-task";

interface Props {
  activity: ActivityWithCategory;
  placement: TaskPlacement;
}

export const ActivityOption = ({ activity, placement }: Props) => {
  const { mutate, reset, status } = useCreateScheduledTask();

  return (
    <AddableOption
      dotStyles={getColorByName(activity.category.color).fillClass}
      name={activity.display_name}
      onAdd={() => mutate({ activity, ...placement })}
      reset={reset}
      status={status}
    />
  );
};
