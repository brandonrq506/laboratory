import { Fragment } from "react/jsx-runtime";
import { useSuspenseQuery } from "@tanstack/react-query";

import type { ActivityWithCategory } from "@/features/activities/types/activity";
import { CreateActivityOption } from "./create-activity-option";
import { activityListQueryOptions } from "@/features/activities/api/queries";
import { filterOptions } from "@/components/form/combo-box/utils/filter-options";
import { transformToOption } from "@/utils/transform-to-option";

interface Props {
  onCreate: (name: string) => void;
  query: string;
  renderActivity: (activity: ActivityWithCategory) => React.ReactNode;
}

export const ActivityOptions = ({ onCreate, query, renderActivity }: Props) => {
  const { data: activities } = useSuspenseQuery(activityListQueryOptions());

  const options = activities.map((activity) => ({
    ...activity,
    ...transformToOption(activity, "id", "name"),
  }));

  const newName = query.trim();
  const isNameTaken = options.some(
    ({ label }) => label.toLowerCase() === newName.toLowerCase(),
  );
  const canCreate = newName ? !isNameTaken : activities.length === 0;

  return (
    <>
      {filterOptions(query, options).map((activity) => (
        <Fragment key={activity.id}>{renderActivity(activity)}</Fragment>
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
