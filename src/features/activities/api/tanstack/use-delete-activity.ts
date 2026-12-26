import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteActivity } from "../axios/delete-activity";
import { refreshActivity } from "../../utils/refresh-activity";

export const useDeleteActivity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteActivity,
    onSuccess: (_, activityId) => refreshActivity(queryClient, activityId),
  });
};
