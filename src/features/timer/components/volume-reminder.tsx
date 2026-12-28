import { NOTIFICATION_DURATION } from "@/constants/durations";
import { SpeakerWaveIcon } from "@heroicons/react/24/outline";
import { useDelayPassed } from "../hooks/use-delay-passed";

export const VolumeReminder = () => {
  const isOver = useDelayPassed(NOTIFICATION_DURATION);

  if (isOver) return null;

  return (
    <p className="text-foreground-muted flex items-center gap-2 text-sm">
      <SpeakerWaveIcon aria-hidden className="size-5" />
      Check your volume
    </p>
  );
};
