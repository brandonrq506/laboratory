import { TimerRoutineGroupContent } from "@/features/routines/components/timer-routine-group-content";
import { TimerScheduledTaskContent } from "./timer-scheduled-task-content";

import { CARD_TYPE, type ScheduledRenderItem } from "../types/scheduled-list";

import type { ScheduledTaskWithEST } from "../types/task";

interface Props {
  item: ScheduledRenderItem<ScheduledTaskWithEST>;
  onToggleExpanded: (routineApplicationId: number) => void;
}

export const TimerScheduledCardContent = ({
  item,
  onToggleExpanded,
}: Props) => {
  switch (item.kind) {
    case CARD_TYPE.WRAP:
      return (
        <TimerRoutineGroupContent
          item={item}
          onToggleExpanded={onToggleExpanded}
        />
      );
    case CARD_TYPE.TASK:
    case CARD_TYPE.EXPANDED_CHILD:
      return <TimerScheduledTaskContent task={item.task} />;
    default:
      return item satisfies never;
  }
};
