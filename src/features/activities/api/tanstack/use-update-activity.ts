import { useMutation, useQueryClient } from "@tanstack/react-query";

import { refreshActivity } from "../../utils/refresh-activity";
import { updateActivity } from "../axios/update-activity";

export const useUpdateActivity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateActivity,
    onSuccess: (_, { activityId }) => refreshActivity(queryClient, activityId),
  });
};
