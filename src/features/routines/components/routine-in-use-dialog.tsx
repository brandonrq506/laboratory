import { useHideRoutine } from "../api/tanstack/use-hide-routine";

import {
  ChevronRightIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import { Description, DialogTitle } from "@headlessui/react";
import { Button } from "@/components/core/button/button";
import { Link } from "@tanstack/react-router";
import { Modal } from "@/components/core/modal/modal";
import { pluralize } from "@/utils/pluralize";

import { CANCEL, CLOSE, HIDE } from "@/constants/actions";
import { ROUTINE } from "@/constants/entities";

import type { RoutineWithItems } from "../types/routine";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  routine: RoutineWithItems;
}

export const RoutineInUseDialog = ({ isOpen, onClose, routine }: Props) => {
  const { mutate: hideRoutine } = useHideRoutine();

  const { hidden_at: hiddenAt, parent_routines: parentRoutines } = routine;
  const canHide = hiddenAt === null;
  const usedIn = pluralize(
    parentRoutines.length,
    "another routine",
    `${parentRoutines.length} routines`,
  );

  const handleHide = () => {
    hideRoutine(routine.id);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          <span className="bg-warning-subtle flex size-10 shrink-0 items-center justify-center rounded-full">
            <InformationCircleIcon
              className="text-warning-text size-6"
              aria-hidden
            />
          </span>
          <div className="space-y-1">
            <DialogTitle className="text-foreground text-base font-semibold">
              {routine.name} is used in {usedIn}
            </DialogTitle>
            <Description className="text-foreground-subtle text-sm">
              To delete it, remove it from there first.
              {canHide &&
                " Or hide it: it leaves your Routines list and keeps working where it's used."}
            </Description>
          </div>
        </div>

        <ul className="divide-border border-border max-h-64 divide-y overflow-y-auto rounded-md border">
          {parentRoutines.map(({ id, name }) => (
            <li key={id}>
              <Link
                to="/routines/$routineId/edit"
                params={{ routineId: id }}
                className="text-foreground hover:bg-surface-hover focus-visible:ring-primary-text flex items-center justify-between px-3 py-2.5 text-sm font-medium outline-hidden focus-visible:ring-2 focus-visible:ring-inset">
                {name}
                <ChevronRightIcon
                  className="text-foreground-faint size-4 shrink-0"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {canHide ? CANCEL : CLOSE}
          </Button>
          {canHide && (
            <Button onClick={handleHide}>{`${HIDE} ${ROUTINE}`}</Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
