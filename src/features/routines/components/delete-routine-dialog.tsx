import { useDeleteRoutine } from "../api/tanstack/use-delete-routine";

import { Button } from "@/components/core/button/button";
import { ConfirmationModal } from "@/components/core/modal/confirmation-modal";
import { RoutineInUseDialog } from "./routine-in-use-dialog";

import { CANCEL, CONFIRM, DELETE } from "@/constants/actions";
import { ROUTINE } from "@/constants/entities";

import type { RoutineWithItems } from "../types/routine";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
  routine: RoutineWithItems;
};

export const DeleteRoutineDialog = ({
  isOpen,
  onClose,
  onDelete = onClose,
  routine,
}: Props) => {
  const { isPending, mutate } = useDeleteRoutine();

  const isBeingUsedSomewhere = routine.parent_routines.length > 0;

  const handleDelete = () => {
    mutate(routine.id, { onSuccess: () => onDelete() });
  };

  if (isBeingUsedSomewhere) {
    return (
      <RoutineInUseDialog isOpen={isOpen} onClose={onClose} routine={routine} />
    );
  }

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
            isLoading={isPending}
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
