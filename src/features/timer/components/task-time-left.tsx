import type { InProgressTaskAPI } from "@/features/tasks/types/task";
import clsx from "clsx";
import { getBigNumberAndLabel } from "../utils/get-big-number-and-label";
import { useMinutesLeft } from "../hooks/use-minutes-left";

interface Props {
  task: InProgressTaskAPI;
  onTimeUp: () => void;
}

export const TaskTimeLeft = ({ task, onTimeUp }: Props) => {
  const minutesLeft = useMinutesLeft(task, { onTimeUp });
  const { bigNumber, label } = getBigNumberAndLabel(minutesLeft);
  const isTimeUp = minutesLeft <= 0;

  return (
    <div role="timer">
      <p
        className={clsx(
          "leading-none tabular-nums",
          isTimeUp
            ? "text-danger-text text-[min(30vw,34dvh)] font-bold"
            : "text-[min(22vw,28dvh)] font-light",
        )}>
        {bigNumber}
      </p>
      <p className="text-foreground-muted text-lg">{label}</p>
    </div>
  );
};
