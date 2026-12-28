import { useApplyRoutine } from "@/features/routines/api/tanstack/use-apply-routine";

import { IconButton } from "@/components/core/button/icon-button";
import { PlayIcon } from "@heroicons/react/24/solid";

import { ROUTINE } from "@/constants/entities";
import { UPLOAD } from "@/constants/actions";

import { INSERT_MODE } from "@/features/tasks/types/task";

const BTN_TEXT = `${UPLOAD} ${ROUTINE}`;

interface Props {
  routineId: number;
}

export const PlayRoutineButton = ({ routineId }: Props) => {
  const { mutate } = useApplyRoutine();

  return (
    <IconButton
      shape="circle"
      aria-label={BTN_TEXT}
      variant="primaryOutline"
      onClick={() => mutate({ routineId, insertMode: INSERT_MODE.APPEND })}>
      <PlayIcon className="size-5" aria-hidden />
    </IconButton>
  );
};
