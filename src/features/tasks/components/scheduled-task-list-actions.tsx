import { IconButton } from "@/components/core";

import {
  INSERT_MODE,
  type InsertMode,
} from "@/features/tasks/types/insert-mode";
import { useState } from "react";

import { BarsArrowDownIcon, BarsArrowUpIcon } from "@heroicons/react/24/solid";
import { AddScheduledTaskMenu } from "./add-scheduled-task-menu";

const APPEND_BUTTON_TEXT = "Append new tasks";
const PREPEND_BUTTON_TEXT = "Prepend new tasks";

type Props = {
  scheduledAt?: string;
};

export const ScheduledTaskListActions = ({ scheduledAt }: Props) => {
  const [insertMode, setInsertMode] = useState<InsertMode>(INSERT_MODE.APPEND);

  return (
    <div className="flex items-center gap-2">
      {insertMode === INSERT_MODE.APPEND ? (
        <IconButton
          aria-label={APPEND_BUTTON_TEXT}
          className="rounded-full"
          onClick={() => setInsertMode(INSERT_MODE.PREPEND)}
          shape="circle"
          title={APPEND_BUTTON_TEXT}
          variant="primaryOutline">
          <BarsArrowDownIcon className="size-5" aria-hidden />
        </IconButton>
      ) : (
        <IconButton
          aria-label={PREPEND_BUTTON_TEXT}
          className="rounded-full"
          onClick={() => setInsertMode(INSERT_MODE.APPEND)}
          shape="circle"
          title={PREPEND_BUTTON_TEXT}
          variant="primaryOutline">
          <BarsArrowUpIcon className="size-5" aria-hidden />
        </IconButton>
      )}

      <AddScheduledTaskMenu insertMode={insertMode} scheduledAt={scheduledAt} />
    </div>
  );
};
