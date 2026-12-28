import type { InProgressTaskAPI } from "@/features/tasks/types/task";
import { getBigNumberAndLabel } from "../utils/get-big-number-and-label";
import { useMinutesLeft } from "../hooks/use-minutes-left";

interface Props {
  task: InProgressTaskAPI;
}

export const TaskTimeLeft = ({ task }: Props) => {
  const { bigNumber, label } = getBigNumberAndLabel(useMinutesLeft(task));

  return (
    <div role="timer">
      <p className="text-[min(22vw,28dvh)] leading-none font-light tabular-nums">
        {bigNumber}
      </p>
      <p className="text-foreground-muted text-lg">{label}</p>
    </div>
  );
};
