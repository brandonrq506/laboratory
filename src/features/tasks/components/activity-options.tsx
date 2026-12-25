import { useSuspenseQuery } from "@tanstack/react-query";

import { ActivityOption } from "./activity-option";
import { CreateActivityOption } from "./create-activity-option";
import type { TaskPlacement } from "../types/task";
import { activityListQueryOptions } from "@/features/activities/api/queries";
import { filterOptions } from "@/components/form/combo-box/utils/filter-options";
import { transformToOption } from "@/utils";

interface Props {
  onCreate: (name: string) => void;
  placement: TaskPlacement;
  query: string;
}

export const ActivityOptions = ({ onCreate, placement, query }: Props) => {
  const { data: activities } = useSuspenseQuery(activityListQueryOptions());

  const options = activities.map((activity) => ({
    ...activity,
    ...transformToOption(activity, "id", "display_name"),
  }));

  const newName = query.trim();
  const isNameTaken = options.some(
    ({ label }) => label.toLowerCase() === newName.toLowerCase(),
  );
  const canCreate = newName ? !isNameTaken : activities.length === 0;

  return (
    <>
      {filterOptions(query, options).map((activity) => (
        <ActivityOption
          key={activity.id}
          activity={activity}
          placement={placement}
        />
      ))}
      {canCreate && (
        <CreateActivityOption
          key={newName}
          name={newName}
          onCreate={() => onCreate(newName)}
        />
      )}
    </>
  );
};
