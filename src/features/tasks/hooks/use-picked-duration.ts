/**
 * Lets a user on a computer pick a duration in a list of activities without leaving the search:
 * left and right move between the durations of the highlighted activity. Enter picks the highlighted
 * activity as Headless UI does, unless `onEnterWithPickedDuration` takes over.
 */
import type { ActivityWithCategory } from "@/features/activities/types/activity";
import { hasChangingTime } from "@/features/activities/utils/has-changing-time";
import { useState } from "react";

interface PickedDuration {
  activityId: number;
  seconds: number;
}

interface Props<Choice> {
  onEnterWithPickedDuration?: (choice: Choice, expectedSeconds: number) => void;
  startFrom?: PickedDuration;
}

const ARROW_STEPS: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
};

export const usePickedDuration = <
  Choice extends { activity?: ActivityWithCategory },
>({
  onEnterWithPickedDuration,
  startFrom,
}: Props<Choice>) => {
  const [picked, setPicked] = useState<PickedDuration | null>(null);

  const clearPickedDuration = () => setPicked(null);

  const getPickedSeconds = (activity: ActivityWithCategory) =>
    [picked, startFrom].find((duration) => duration?.activityId === activity.id)
      ?.seconds;

  const pickNeighbor = (activity: ActivityWithCategory, step: number) => {
    const { exp_seconds, exp_seconds_options, id } = activity;
    const current = getPickedSeconds(activity) ?? exp_seconds;
    const neighbor =
      exp_seconds_options[exp_seconds_options.indexOf(current) + step];

    if (neighbor) setPicked({ activityId: id, seconds: neighbor });
  };

  const handleKeyDown = (event: React.KeyboardEvent, choice: Choice | null) => {
    const step = ARROW_STEPS[event.key];
    const activity = choice?.activity;

    if (step && activity && hasChangingTime(activity)) {
      event.preventDefault();
      pickNeighbor(activity, step);
      return;
    }

    const pickedSeconds = activity && getPickedSeconds(activity);
    if (event.key === "Enter" && pickedSeconds && onEnterWithPickedDuration) {
      event.preventDefault();
      onEnterWithPickedDuration(choice, pickedSeconds);
      return;
    }

    clearPickedDuration();
  };

  return { clearPickedDuration, getPickedSeconds, handleKeyDown };
};
