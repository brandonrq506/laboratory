import { TimeInput } from "@/components/form/time-input/time-input";
import { useForm } from "react-hook-form";
import { wallClockTransform } from "@/components/form/time-input/utils/time-input-transforms";

import type { DayWindow } from "../types/day-window";
import { getDayName } from "../utils/get-day-name";
import { isValidDayWindow } from "../utils/is-valid-day-window";
import { useUpdateDayWindow } from "../api/tanstack/use-update-day-window";

interface Props {
  dayWindow: DayWindow;
}

export const DayWindowRow = ({ dayWindow }: Props) => {
  const { day_of_week, day_start, day_end } = dayWindow;
  const dayName = getDayName(day_of_week);
  const { mutate, isError } = useUpdateDayWindow();

  const { control, formState, handleSubmit, reset } = useForm({
    values: { day_start: day_start ?? "", day_end: day_end ?? "" },
    shouldFocusError: false,
  });
  const { errors, isDirty } = formState;

  const saveChanges = handleSubmit((times) => {
    if (!isDirty) return;

    mutate(
      {
        day_of_week,
        day_start: times.day_start || null,
        day_end: times.day_end || null,
      },
      { onError: () => reset() },
    );
  });

  const errorMessage =
    errors.day_end?.message ??
    (isError && `Could not save ${dayName}. Its previous times were restored.`);

  return (
    <div onBlur={saveChanges}>
      <div className="grid grid-cols-[6rem_1fr_1fr] items-center gap-3">
        <span className="text-foreground text-sm font-medium">{dayName}</span>
        <TimeInput
          control={control}
          name="day_start"
          label={`${dayName} Day Start`}
          hideLabel
          transform={wallClockTransform}
        />
        <TimeInput
          control={control}
          name="day_end"
          label={`${dayName} Day End`}
          hideLabel
          hideErrorMessage
          rules={{
            validate: (_, times) =>
              isValidDayWindow(times) || "Day End must be later than Day Start",
          }}
          transform={wallClockTransform}
        />
      </div>
      {errorMessage && (
        <p role="alert" className="text-danger-text mt-2 text-sm font-light">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
