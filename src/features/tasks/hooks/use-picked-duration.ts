/**
 * Lets a user on a computer pick a duration in the add pop-up without leaving the search:
 * left and right move between the durations of the highlighted activity, and Enter adds the picked one.
 */
import type { ActivityWithCategory } from "@/features/activities/types/activity";
import type { AddableChoice } from "../types/addable-choice";
import { hasChangingTime } from "@/features/activities/utils/has-changing-time";
import { useState } from "react";

interface PickedDuration {
  activityId: number;
  seconds: number;
}

const ARROW_STEPS: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
};

export const usePickedDuration = (
  onAdd: (choice: AddableChoice, expectedSeconds: number) => void,
) => {
  const [picked, setPicked] = useState<PickedDuration | null>(null);

  const clearPickedDuration = () => setPicked(null);

  const getPickedSeconds = (activity: ActivityWithCategory) =>
    picked?.activityId === activity.id ? picked.seconds : undefined;

  const pickNeighbor = (activity: ActivityWithCategory, step: number) => {
    const { exp_seconds, exp_seconds_options, id } = activity;
    const current = getPickedSeconds(activity) ?? exp_seconds;
    const neighbor =
      exp_seconds_options[exp_seconds_options.indexOf(current) + step];

    if (neighbor) setPicked({ activityId: id, seconds: neighbor });
  };

  const handleKeyDown = (
    event: React.KeyboardEvent,
    choice: AddableChoice | null,
  ) => {
    const step = ARROW_STEPS[event.key];
    const activity = choice?.activity;

    if (step && activity && hasChangingTime(activity)) {
      event.preventDefault();
      pickNeighbor(activity, step);
      return;
    }

    const pickedSeconds = activity && getPickedSeconds(activity);
    if (event.key === "Enter" && pickedSeconds) {
      event.preventDefault();
      onAdd(choice, pickedSeconds);
      return;
    }

    clearPickedDuration();
  };

  return { clearPickedDuration, getPickedSeconds, handleKeyDown };
};
