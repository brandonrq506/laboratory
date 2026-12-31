import { FutureRoutineGroupContent } from "@/features/routines/components/future-routine-group-content";
import { FutureScheduledTaskContent } from "./future-scheduled-task-content";

import { CARD_TYPE, type ScheduledRenderItem } from "../types/scheduled-list";

import type { ScheduledTaskPreview } from "../types/task";

interface Props {
  item: ScheduledRenderItem<ScheduledTaskPreview>;
  onAskToDelete: (taskId: number) => void;
  onToggleExpanded: (routineApplicationId: number) => void;
}

export const FutureScheduledCardContent = ({
  item,
  onAskToDelete,
  onToggleExpanded,
}: Props) => {
  switch (item.kind) {
    case CARD_TYPE.WRAP:
      return (
        <FutureRoutineGroupContent
          item={item}
          onToggleExpanded={onToggleExpanded}
        />
      );
    case CARD_TYPE.TASK:
    case CARD_TYPE.EXPANDED_CHILD:
      return (
        <FutureScheduledTaskContent
          onAskToDelete={onAskToDelete}
          task={item.task}
        />
      );
    default:
      return item satisfies never;
  }
};
