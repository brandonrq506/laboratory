import { useSuspenseQuery } from "@tanstack/react-query";

import { Card } from "@/components/layout/card";
import { IdleTimer } from "./idle-timer";
import { RunningTimer } from "./running-timer";
import { inProgressTasksQueryOptions } from "@/features/tasks/api/queries";

export const TimerPanel = () => {
  const { data } = useSuspenseQuery(inProgressTasksQueryOptions());

  const isIdle = data === undefined || data.length === 0;

  const task = data[0];

  return (
    <Card className="top-safe-16 lg:top-safe-4 sticky z-[1]">
      {isIdle && <IdleTimer />}
      {!isIdle && <RunningTimer task={task} />}
    </Card>
  );
};
