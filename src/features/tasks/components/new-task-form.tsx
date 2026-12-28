import { useForm } from "react-hook-form";

import { ActivityComboBox } from "@/features/activities/components/activity-combo-box";
import type { NewTaskForm as FormType } from "../types/task-form";
import { TextArea } from "@/components/form/textarea/text-area";
import { TimeInput } from "@/components/form/time-input/time-input";
import { instantOnTransform } from "@/components/form/time-input/utils/time-input-transforms";

import { Button } from "@/components/core/button/button";
import { CREATE } from "@/constants/actions";
import { TASK } from "@/constants/entities";
import { useEffect } from "react";

import { isAfter, parseISO } from "date-fns";

interface Props {
  date: Date;
  initialValues: FormType;
  isError: boolean;
  isPending: boolean;
  onSubmit: (data: FormType) => void;
}

export const NewTaskForm = ({
  date,
  initialValues,
  isError,
  isPending,
  onSubmit,
}: Props) => {
  const { control, formState, getValues, handleSubmit, register, setFocus } =
    useForm<FormType>({
      defaultValues: initialValues,
    });
  const { errors } = formState;

  useEffect(() => setFocus("activity"), [setFocus]);

  return (
    <form
      onSubmit={handleSubmit((data) => onSubmit(data))}
      className="flex flex-col gap-y-2">
      <ActivityComboBox
        control={control}
        name="activity"
        hideLabel
        rules={{ required: "Please select an activity" }}
      />

      <TimeInput
        label="Start Time"
        name="start_time"
        control={control}
        transform={instantOnTransform(date)}
        rules={{ required: "Start time is required." }}
      />

      <TimeInput
        label="End Time"
        name="end_time"
        control={control}
        transform={instantOnTransform(date)}
        rules={{
          required: "End time is required.",
          validate: {
            isAfterStartTime: (v) => {
              const { start_time } = getValues();
              const endTime = parseISO(v);
              const startTime = parseISO(start_time);

              return (
                isAfter(endTime, startTime) ||
                "End time must be after start time"
              );
            },
          },
        }}
      />

      <TextArea
        label="Notes"
        autoComplete="off"
        registration={register("note", {
          maxLength: {
            value: 2000,
            message: "Max 2000 characters",
          },
        })}
        description="Max 2000 characters"
        error={errors.note?.message}
      />

      {isError && (
        <p role="alert" className="text-danger-text mt-2 text-sm font-light">
          Could not save the task. Try again.
        </p>
      )}

      <div className="flex justify-center">
        <Button type="submit" isLoading={isPending} disabled={isPending}>
          {`${CREATE} ${TASK}`}
        </Button>
      </div>
    </form>
  );
};
