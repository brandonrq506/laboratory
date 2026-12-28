import { Badge } from "@/components/core/badge/badge";
import { DeleteRoutineItem } from "./delete-routine-item";
import { DurationLabel } from "@/components/core/time/duration-label";
import { Fragment } from "react/jsx-runtime";
import { RainbowBadge } from "@/components/core/badge/rainbow-badge";
import { StartTimeLabel } from "@/components/core/time/start-time-label";

import {
  ROUTINE_ITEM_TYPE,
  type RoutineItemWithExpectedStartTime,
} from "../types/routine";

type Props = {
  routineId: number;
  item: RoutineItemWithExpectedStartTime;
};

export const RoutineItemContent = ({ routineId, item }: Props) => {
  return (
    <Fragment>
      <div className="flex grow items-center gap-2">
        {/* I need to find a better way to do this */}
        {item.type === ROUTINE_ITEM_TYPE.ACTIVITY ? (
          <Badge color={item.category_color}>{item.item_name}</Badge>
        ) : (
          <RainbowBadge>{item.item_name}</RainbowBadge>
        )}

        <div className="text-foreground-muted flex gap-2 text-xs">
          <StartTimeLabel date={item.expected_start_time} />
          <DurationLabel seconds={item.item_exp_seconds} />
        </div>
      </div>
      <DeleteRoutineItem itemId={item.id} routineId={routineId} />
    </Fragment>
  );
};
