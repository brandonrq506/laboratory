import { ComboboxOption } from "@headlessui/react";
import type { MutationStatus } from "@tanstack/react-query";
import { clsx } from "clsx";

import type { ActivityWithCategory } from "@/features/activities/types/activity";
import type { AddableChoice } from "../types/addable-choice";
import { Dot } from "@/components/core/dot/dot";
import { DurationButtons } from "./duration-buttons";
import { QueryStatusIndicator } from "@/components/core/query-status-indicator/query-status-indicator";
import { getColorByName } from "@/features/colors/utils/get-color-by-name";
import { hasChangingTime } from "@/features/activities/utils/has-changing-time";
import { useOnlineStatus } from "@/hooks/use-online-status";

const ROUTINE_DOT_STYLES =
  "ring-foreground-subtle rounded-full fill-white ring-1 dark:ring-white";

interface Props {
  activity?: ActivityWithCategory;
  name: string;
  onAdd: AddableChoice["add"];
  pickedSeconds?: number;
  reset: () => void;
  status: MutationStatus;
}

export const AddableOption = ({
  activity,
  name,
  onAdd,
  pickedSeconds,
  reset,
  status,
}: Props) => {
  const isOnline = useOnlineStatus();
  const isDisabled = !isOnline || status === "pending";
  const hasDurations = activity && hasChangingTime(activity);
  const dotStyles = activity
    ? getColorByName(activity.category.color).fillClass
    : ROUTINE_DOT_STYLES;

  return (
    <div
      className={clsx(
        "has-data-focus:bg-surface-hover flex items-center rounded-md",
        hasDurations && "pr-2",
      )}>
      <ComboboxOption
        value={{ activity, add: onAdd } satisfies AddableChoice}
        disabled={isDisabled}
        className="text-foreground flex h-13 min-w-0 flex-1 cursor-pointer touch-manipulation items-center gap-2 px-2 data-disabled:cursor-not-allowed data-disabled:opacity-50 sm:h-11">
        <div className="grid size-5 shrink-0 place-items-center">
          {status === "idle" ? (
            <Dot colorStyles={dotStyles} sizeStyles="size-2.5" />
          ) : (
            <QueryStatusIndicator status={status} reset={reset} />
          )}
        </div>
        <span className="truncate">{name}</span>
      </ComboboxOption>
      {hasDurations && (
        <DurationButtons
          disabled={isDisabled}
          label={`${name} durations`}
          onSelect={onAdd}
          options={activity.exp_seconds_options}
          selected={pickedSeconds ?? activity.exp_seconds}
        />
      )}
    </div>
  );
};
