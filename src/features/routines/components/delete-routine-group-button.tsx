import { DELETE } from "@/constants/actions";
import { IconButton } from "@/components/core";
import { ROUTINE } from "@/constants/entities";
import { TrashIcon } from "@heroicons/react/24/outline";

interface Props {
  routineName: string;
  onClick: () => void;
}

export const DeleteRoutineGroupButton = ({ routineName, onClick }: Props) => (
  <IconButton
    variant="dangerOutline"
    onClick={onClick}
    aria-label={`${DELETE} ${routineName} ${ROUTINE.toLowerCase()}`}>
    <TrashIcon aria-hidden className="size-5" />
  </IconButton>
);
