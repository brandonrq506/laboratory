import type { TimeBox } from "../types/time-box";
import { describeMinutesLeft } from "../utils/describe-minutes-left";
import { useMinutesLeft } from "../hooks/use-minutes-left";

interface Props {
  timeBox: TimeBox;
}

export const FocusTimeLeft = ({ timeBox }: Props) => {
  const { amount, label } = describeMinutesLeft(useMinutesLeft(timeBox));

  return (
    <div role="timer">
      <p className="text-[min(22vw,28dvh)] leading-none font-light tabular-nums">
        {amount}
      </p>
      <p className="text-foreground-muted text-lg">{label}</p>
    </div>
  );
};
