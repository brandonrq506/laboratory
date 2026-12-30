/**
 * The search on the idle timer. It picks an activity and, when the time of that activity changes,
 * how long the task should take.
 */
import { CheckIcon, ChevronUpDownIcon } from "@heroicons/react/20/solid";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Description,
  Field,
  Label,
} from "@headlessui/react";
import { type Control, useController } from "react-hook-form";
import { type RefObject, useState } from "react";
import { clsx } from "clsx";
import { useQuery } from "@tanstack/react-query";

import type {
  ActivityDurationOption,
  StartTaskForm,
} from "@/features/tasks/types/task-form";
import { Dot } from "@/components/core/dot/dot";
import { DurationButtons } from "@/features/tasks/components/duration-buttons";
import { activityListQueryOptions } from "@/features/activities/api/queries";
import { filterOptions } from "@/components/form/combo-box/utils/filter-options";
import { formatSeconds } from "@/utils/duration";
import { getColorByName } from "@/features/colors/utils/get-color-by-name";
import { hasChangingTime } from "@/features/activities/utils/has-changing-time";
import { transformToOption } from "@/utils/transform-to-option";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { usePickedDuration } from "@/features/tasks/hooks/use-picked-duration";

interface Props {
  control: Control<StartTaskForm>;
  focusOnDurationClick: RefObject<HTMLElement | null>;
}

export const ActivityDurationComboBox = ({
  control,
  focusOnDurationClick,
}: Props) => {
  const isOnline = useOnlineStatus();
  const [query, setQuery] = useState("");
  const { data: activities = [] } = useQuery(activityListQueryOptions());
  const {
    field: { name, onBlur, onChange, ref, value },
    fieldState: { invalid },
  } = useController({ control, name: "activity", rules: { required: true } });

  const { clearPickedDuration, getPickedSeconds, handleKeyDown } =
    usePickedDuration({
      startFrom: value?.expectedSeconds
        ? { activityId: value.activity.id, seconds: value.expectedSeconds }
        : undefined,
    });

  const options = activities.map((activity) => ({
    ...transformToOption(activity, "id", "name"),
    activity,
    expectedSeconds: hasChangingTime(activity)
      ? (getPickedSeconds(activity) ?? activity.exp_seconds)
      : undefined,
  })) satisfies ActivityDurationOption[];

  const matches = filterOptions(query, options);

  const pickWithDuration = (
    option: ActivityDurationOption,
    expectedSeconds: number,
  ) => {
    // Headless UI only closes the list when the focus leaves it, and empties an unpicked input as it closes.
    focusOnDurationClick.current?.focus();
    onChange({ ...option, expectedSeconds });
  };

  return (
    <Field>
      <Label className="sr-only">Activities</Label>
      <Combobox<ActivityDurationOption | null>
        by="value"
        value={value}
        onChange={onChange}
        onClose={() => {
          setQuery("");
          clearPickedDuration();
        }}>
        {({ activeOption, open }) => (
          <div className="relative">
            <ComboboxInput
              className={clsx(
                "bg-surface text-foreground ring-input-border focus:ring-focus-ring w-full rounded-md border-0 py-1.5 pl-3 shadow-xs ring-1 ring-inset focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6",
                value?.expectedSeconds ? "pr-20" : "pr-10",
                invalid &&
                  "text-invalid-text ring-invalid-border placeholder:text-invalid-placeholder focus:ring-danger-ring",
              )}
              onBlur={onBlur}
              name={name}
              ref={ref}
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => handleKeyDown(event, activeOption)}
              displayValue={(option: ActivityDurationOption | null) =>
                option?.label ?? ""
              }
              aria-invalid={invalid}
            />
            {!open && value?.expectedSeconds && (
              <Description
                as="span"
                className="text-foreground-muted pointer-events-none absolute inset-y-0 right-9 flex items-center text-sm tabular-nums">
                {formatSeconds(value.expectedSeconds)}
              </Description>
            )}
            <ComboboxButton className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-hidden">
              <span className="sr-only">ComboBox button</span>
              <ChevronUpDownIcon
                className="text-foreground-faint size-5"
                aria-hidden="true"
              />
            </ComboboxButton>

            {matches.length > 0 && (
              <ComboboxOptions
                modal={false}
                anchor={{
                  to: "bottom start",
                  padding: "1.5rem",
                  gap: "0.5rem",
                }}
                className="bg-elevated ring-border-subtle z-10 w-[var(--input-width)] min-w-[min(20rem,calc(100vw-3rem))] overflow-auto rounded-md py-1 text-base shadow-lg ring-1 focus:outline-hidden sm:text-sm">
                {matches.map((option) => (
                  <div
                    key={option.value}
                    className="has-data-focus:bg-selection flex items-center">
                    <ComboboxOption
                      value={option}
                      className="group text-foreground data-focus:text-selection-foreground flex min-w-0 flex-1 cursor-default items-center gap-2 px-3 py-1.5 select-none">
                      <Dot
                        className="shrink-0"
                        colorStyles={
                          getColorByName(option.activity.category.color)
                            .fillClass
                        }
                        sizeStyles="size-2"
                      />
                      <span className="truncate group-data-selected:font-semibold">
                        {option.label}
                      </span>
                      <CheckIcon
                        className="text-accent group-data-focus:text-selection-foreground ml-auto hidden size-5 shrink-0 group-data-selected:block"
                        aria-hidden="true"
                      />
                    </ComboboxOption>
                    {option.expectedSeconds && (
                      <div className="py-1 pr-2">
                        <DurationButtons
                          disabled={!isOnline}
                          label={`${option.label} durations`}
                          onSelect={(seconds) =>
                            pickWithDuration(option, seconds)
                          }
                          options={option.activity.exp_seconds_options}
                          selected={option.expectedSeconds}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </ComboboxOptions>
            )}
          </div>
        )}
      </Combobox>
    </Field>
  );
};
