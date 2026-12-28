import { completeInProgressTask } from "../orchestrator";
import { completeTask } from "../axios/complete-task";
import { optimisticMutation } from "@/utils/tanstack/helpers/optimistic-mutation";
import { taskKeys } from "../queries";
import { useMutation } from "@tanstack/react-query";

export const useCompleteTask = () =>
  useMutation(
    optimisticMutation({
      affectedKey: taskKeys.all,
      mutationFn: completeTask,
      change: (qc, task) => completeInProgressTask({ qc, task }),
    }),
  );
