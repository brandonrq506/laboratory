import { Card } from "@/components/layout";
import type { CompletedTaskAPI } from "../types/completed-task";
import { Dot } from "@/components/core";
import { TrashIcon } from "@heroicons/react/24/outline";

import { formatDatetimeTo12hTime, secondsToTime } from "@/utils";
import { getColorByName } from "@/features/colors/utils/get-color-by-name";
import { getDurationInSeconds } from "../utils/get-duration-in-seconds";

type Props = { task: CompletedTaskAPI };

export const ExampleCompletedTask = ({ task }: Props) => {
  const color = getColorByName(task.activity.category.color);
  const durationSeconds = getDurationInSeconds(task.start_time, task.end_time);

  return (
    <Card className="flex justify-between shadow-xs">
      <div className="flex flex-col justify-between">
        <div className="flex items-center gap-1.5">
          <Dot sizeStyles="size-2" colorStyles={color.fillClass} />
          <p className="text-sm font-semibold">{task.activity.display_name}</p>
          <p className="text-foreground-muted text-xs tabular-nums">
            {secondsToTime(durationSeconds)}
          </p>
        </div>

        <div className="text-foreground-muted flex gap-1 text-xs">
          <p className="tabular-nums">
            {formatDatetimeTo12hTime(task.start_time)}
          </p>
          <p>{` — `}</p>
          <p className="tabular-nums">
            {formatDatetimeTo12hTime(task.end_time)}
          </p>
        </div>
      </div>

      <TrashIcon
        className="text-foreground-muted my-auto size-5 cursor-pointer"
        aria-hidden
      />
    </Card>
  );
};
