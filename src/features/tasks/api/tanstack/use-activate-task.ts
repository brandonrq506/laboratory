import { activateScheduledTask } from "../orchestrator";
import { activateTask } from "../axios/activate-task";
import { optimisticMutation } from "@/utils/tanstack/helpers/optimistic-mutation";
import { taskKeys } from "../queries";
import { useMutation } from "@tanstack/react-query";

export const useActivateTask = () =>
  useMutation(
    optimisticMutation({
      affectedKey: taskKeys.all,
      mutationFn: activateTask,
      change: (qc, { taskId, timestamp }) =>
        activateScheduledTask({ qc, taskIdToActivate: taskId, timestamp }),
    }),
  );
