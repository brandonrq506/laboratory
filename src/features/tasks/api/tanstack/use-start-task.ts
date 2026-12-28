import { optimisticMutation } from "@/utils/tanstack/helpers/optimistic-mutation";
import { promoteScheduledToInProgress } from "../orchestrator";
import { startTask } from "../axios/start-task";
import { taskKeys } from "../queries";
import { useMutation } from "@tanstack/react-query";

export const useStartTask = () =>
  useMutation(
    optimisticMutation({
      affectedKey: taskKeys.all,
      mutationFn: startTask,
      change: (qc, task) => promoteScheduledToInProgress({ qc, task }),
    }),
  );
