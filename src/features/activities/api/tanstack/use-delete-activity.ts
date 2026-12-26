import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activityByIdQueryOptions, activityListQueryOptions } from "../queries";
import { deleteActivity } from "../axios/delete-activity";
import { invalidateQueries } from "@/utils/tanstack/helpers";
import { routineKeys } from "@/features/routines/api/queries";
import { taskKeys } from "@/features/tasks/api/queries";

export const useDeleteActivity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteActivity,
    onSuccess: (_, activityId) => {
      invalidateQueries(
        queryClient,
        activityListQueryOptions(),
        { queryKey: taskKeys.all },
        { queryKey: routineKeys.all },
      );
      queryClient.removeQueries(activityByIdQueryOptions(activityId));
    },
  });
};
