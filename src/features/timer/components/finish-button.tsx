import { FINISH, RETRY } from "@/constants/actions";
import { Button } from "@/components/core/button/button";
import type { InProgressTaskAPI } from "@/features/tasks/types/task";
import { toTaskCompletedNow } from "../utils/to-task-completed-now";
import { useCompleteTaskAfterServerConfirms } from "@/features/tasks/api/tanstack/use-complete-task-after-server-confirms";

interface Props {
  task: InProgressTaskAPI;
  isDisabled: boolean;
}

export const FinishButton = ({ task, isDisabled }: Props) => {
  const { mutate, isError, isPending } = useCompleteTaskAfterServerConfirms();

  return (
    <Button
      size="xl"
      variant="secondary"
      className="w-full justify-center"
      disabled={isDisabled}
      isLoading={isPending}
      onClick={() => mutate(toTaskCompletedNow(task))}>
      {isError ? RETRY : FINISH}
    </Button>
  );
};
