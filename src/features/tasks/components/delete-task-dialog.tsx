import { useDeleteTask } from "../api/tanstack/use-delete-task";

import { CANCEL, CONFIRM, DELETE } from "@/constants/actions";
import { Button } from "@/components/core/button/button";
import { ConfirmationModal } from "@/components/core/modal/confirmation-modal";
import { TASK } from "@/constants/entities";

type Props = {
  onClose: () => void;
  taskId: number | null;
};

export const DeleteTaskDialog = ({ onClose, taskId }: Props) => {
  const { mutate } = useDeleteTask();

  const handleDelete = () => {
    if (taskId === null) return;

    mutate(taskId);
    onClose();
  };

  return (
    <ConfirmationModal
      isOpen={taskId !== null}
      onClose={onClose}
      icon="danger"
      title={`${DELETE} ${TASK}`}
      description="Are you sure you want to delete this task?"
      actions={
        <>
          <Button
            variant="danger"
            onClick={handleDelete}
            className="inline-flex w-full justify-center sm:ml-3 sm:w-auto">
            {CONFIRM}
          </Button>
          <Button
            onClick={onClose}
            variant="secondary"
            className="mt-3 inline-flex w-full justify-center sm:mt-0 sm:w-auto">
            {CANCEL}
          </Button>
        </>
      }
    />
  );
};
