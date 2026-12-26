import { formatDuration } from "date-fns";
import { secondsInMinute } from "date-fns/constants";

import { MINUTE_SUFFIX } from "../constants/performance";

interface Props {
  seconds: number;
}

export const PlannedTime = ({ seconds }: Props) => {
  const minutes = seconds / secondsInMinute;

  return (
    <span className="text-foreground-muted text-xs whitespace-nowrap tabular-nums">
      planned{" "}
      <span aria-hidden>
        {minutes}
        {MINUTE_SUFFIX}
      </span>
      <span className="sr-only">{formatDuration({ minutes })}</span>
    </span>
  );
};
