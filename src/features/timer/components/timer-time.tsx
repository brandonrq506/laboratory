import { secondsToHHmmss } from "@/utils";
import { useUserPreference } from "@/features/user-preferences/hooks";

import { Stopwatch } from "./stopwatch";
import { Timer } from "./timer";
import { TimerTimeTab } from "./timer-time-tab";

import { USER_PREFERENCE_KEY } from "@/features/user-preferences/types/user-preference-keys";

interface Props {
  start_time: string;
  exp_seconds: number;
}

export const TimerTime = ({ start_time, exp_seconds }: Props) => {
  const preference = useUserPreference(USER_PREFERENCE_KEY.SHOW_REMAINING_TIME);
  const showRemainingTime = preference?.value === "true";

  return (
    <TimerTimeTab>
      {showRemainingTime ? (
        <Timer start_time={start_time} exp_seconds={exp_seconds} />
      ) : (
        <Stopwatch start_at={start_time} />
      )}
      <span className="text-foreground-secondary font-light">/</span>
      <span className="tabular-nums">{secondsToHHmmss(exp_seconds)}</span>
    </TimerTimeTab>
  );
};
