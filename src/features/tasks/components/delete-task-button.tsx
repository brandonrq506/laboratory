import { IconButton } from "@/components/core/button/icon-button";
import { TrashIcon } from "@heroicons/react/24/outline";

import { DELETE } from "@/constants/actions";
import { TASK } from "@/constants/entities";

interface Props {
  onClick: () => void;
}

export const DeleteTaskButton = ({ onClick }: Props) => (
  <IconButton
    shape="circle"
    aria-label={`${DELETE} ${TASK}`}
    variant="dangerOutline"
    onClick={onClick}>
    <TrashIcon className="size-5" aria-hidden />
  </IconButton>
);
