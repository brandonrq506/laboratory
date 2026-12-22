import { useDeleteRoutine } from "../api/tanstack/use-delete-routine";

import { Button, ConfirmationModal } from "@/components/core";
import { CANCEL, CONFIRM, DELETE } from "@/constants/actions";
import { ROUTINE } from "@/constants/entities";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
  routineId: number;
};

export const DeleteRoutineDialog = ({
  isOpen,
  onClose,
  onDelete = onClose,
  routineId,
}: Props) => {
  const { mutate } = useDeleteRoutine();

  const handleDelete = () => {
    mutate(routineId);
    onDelete();
  };

  return (
    <ConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      icon="danger"
      title={`${DELETE} ${ROUTINE}`}
      description="Are you sure you want to delete this routine?"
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
