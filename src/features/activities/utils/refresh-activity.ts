/**
 * Tasks and routines show the name of their activity, so a change to it reloads
 * them too. Pages opened from one activity or task read its title only once, so
 * those are forgotten and load again the next time they open.
 */
import {
  activityByIdQueryOptions,
  activityListQueryOptions,
} from "../api/queries";
import type { QueryClient } from "@tanstack/react-query";
import { invalidateQueries } from "@/utils/tanstack/helpers/invalidate-queries";
import { routineKeys } from "@/features/routines/api/queries";
import { taskKeys } from "@/features/tasks/api/queries";

export const refreshActivity = (
  queryClient: QueryClient,
  activityId: number,
) => {
  void invalidateQueries(
    queryClient,
    activityListQueryOptions(),
    { queryKey: taskKeys.all },
    { queryKey: routineKeys.all },
  );
  queryClient.removeQueries(activityByIdQueryOptions(activityId));
  queryClient.removeQueries({ queryKey: taskKeys.details() });
};
