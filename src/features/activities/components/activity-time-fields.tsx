import { Fieldset, Legend } from "@headlessui/react";
import { useFormContext, useWatch } from "react-hook-form";
import clsx from "clsx";
import { useId } from "react";

import { ACTIVITY_TIME, type ActivityFormValues } from "../types/activity-form";
import { isValidDuration, replaceClosestWithUsual } from "../utils/durations";
import {
  minutesToSameTimeFields,
  sameTimeFieldsToMinutes,
} from "../utils/activity-time";
import { ActivityDurationFields } from "./activity-duration-fields";
import { DurationPicker } from "./duration-picker";

const ANSWERS = [
  {
    example: "A shower is always 10 minutes.",
    Fields: ActivityDurationFields,
    label: "Same every time",
    value: ACTIVITY_TIME.SAME,
  },
  {
    example: "Reading can be 15 minutes or 60.",
    Fields: DurationPicker,
    label: "It changes",
    value: ACTIVITY_TIME.CHANGES,
  },
];

export const ActivityTimeFields = () => {
  const { control, getValues, register, resetField, setValue } =
    useFormContext<ActivityFormValues>();
  const activityTime = useWatch({ control, name: "activity_time" });
  const id = useId();

  const changeAnswer = () => {
    const { activity_time, durations, ...sameTimeFields } = getValues();

    resetField("new_duration");

    if (activity_time === ACTIVITY_TIME.SAME) {
      const usualTime = minutesToSameTimeFields(durations.usual);
      setValue("exp_time_hours", usualTime.exp_time_hours);
      setValue("exp_time_minutes", usualTime.exp_time_minutes);
      return;
    }

    const usualMinutes = sameTimeFieldsToMinutes(sameTimeFields);
    if (isValidDuration(usualMinutes)) {
      setValue("durations", replaceClosestWithUsual(durations, usualMinutes));
    }
  };

  return (
    <Fieldset className="sm:col-span-2">
      <Legend className="text-foreground text-sm leading-6 font-medium">
        How long does it take?
      </Legend>

      <div className="mt-1 grid gap-2 text-sm">
        {ANSWERS.map(({ example, Fields, label, value }) => {
          const isChosen = value === activityTime;
          const exampleId = `${id}-${value}`;

          return (
            <div
              key={value}
              className={clsx(
                "rounded-lg ring-inset",
                isChosen ? "ring-accent ring-2" : "ring-input-border ring-1",
              )}>
              <label className="flex cursor-pointer gap-3 px-3 py-2.5">
                <input
                  type="radio"
                  value={value}
                  aria-describedby={exampleId}
                  aria-label={label}
                  className="not-checked:bg-surface border-input-border text-accent focus:ring-focus-ring focus:ring-offset-elevated mt-0.5"
                  {...register("activity_time", { onChange: changeAnswer })}
                />
                <span>
                  <span className="text-foreground block font-semibold">
                    {label}
                  </span>
                  <span id={exampleId} className="text-foreground-subtle block">
                    {example}
                  </span>
                </span>
              </label>

              {isChosen && (
                <div className="mx-3 border-t py-3">
                  <Fields />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Fieldset>
  );
};
