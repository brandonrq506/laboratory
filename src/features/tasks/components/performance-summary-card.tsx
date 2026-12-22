import type { CompletedTaskAPI } from "@/features/tasks/types/completed-task";

import { Card } from "@/components/layout/card";
import { PerformanceDelta } from "./performance-delta";
import { getMotivationalMessage } from "@/features/motivational-message/utils/get-motivational-message";
import { getPerformanceSummary } from "@/features/tasks/utils/get-performance-summary";

interface Props {
  tasks: CompletedTaskAPI[];
  withMessage?: boolean;
}

export const PerformanceSummaryCard = ({
  tasks,
  withMessage = true,
}: Props) => {
  const summary = getPerformanceSummary(tasks);
  const showDelta = !withMessage || summary.total > 0;

  return (
    <Card className="shadow-xs">
      <div className="flex min-h-9 items-center justify-between gap-2">
        {showDelta && (
          <PerformanceDelta
            minutes={summary.netDelta}
            tier={summary.tier}
            className="text-sm font-semibold xl:text-base"
          />
        )}
        {withMessage && (
          <span className="text-foreground-muted text-sm tracking-widest">
            {getMotivationalMessage({ tasks })}
          </span>
        )}
      </div>
    </Card>
  );
};
