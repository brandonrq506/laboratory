import { useTimer } from "@/hooks/use-timer";
import { useUserPreference } from "@/features/user-preferences/hooks/use-user-preference";

import clsx from "clsx";
import { formatRunningTime } from "@/utils/duration";

import { USER_PREFERENCE_KEY } from "@/features/user-preferences/types/user-preference";

interface Props {
  start_time: string;
  exp_seconds: number;
}

export const TimerTime = ({ start_time, exp_seconds }: Props) => {
  const preference = useUserPreference(USER_PREFERENCE_KEY.SHOW_REMAINING_TIME);
  const secondsLeft = useTimer({ start_time, exp_seconds });

  const showRemainingTime = preference?.value === "true";
  const secondsSpent = exp_seconds - secondsLeft;
  const isLate = secondsLeft < 0;

  return (
    <span className={clsx("tabular-nums", isLate && "text-danger-emphasis")}>
      {formatRunningTime(showRemainingTime ? secondsLeft : secondsSpent)}
    </span>
  );
};
