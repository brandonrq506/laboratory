import { useController, useForm } from "react-hook-form";

import { Badge } from "@/components/core/badge/badge";
import { Button } from "@/components/core/button/button";
import { DateInput } from "@/components/form/date-input/date-input";
import { DurationLabel } from "@/components/core/time/duration-label";
import { ExpectedTimeField } from "./expected-time-field";
import { HeadingLarge } from "@/components/layout/headings/heading-large";
import type { ScheduleForm } from "../types/task-form";
import type { ScheduledTaskAPI } from "../types/task";
import { TextArea } from "@/components/form/textarea/text-area";

import { getToday } from "@/utils/get-today";
import { hasChangingTime } from "@/features/activities/utils/has-changing-time";

import type { DirtyFields } from "@/types/core/form";

import { TASK } from "@/constants/entities";
import { UPDATE } from "@/constants/actions";

interface Props {
  initialValues: ScheduleForm;
  onSubmit: (
    data: ScheduleForm,
    dirtyFields: DirtyFields<ScheduleForm>,
  ) => void;
  task: ScheduledTaskAPI;
}

export const ScheduledTaskForm = ({ initialValues, task, onSubmit }: Props) => {
  const { control, formState, handleSubmit, register } = useForm<ScheduleForm>({
    values: initialValues,
  });
  const { field: expectedTime } = useController({
    control,
    name: "expected_seconds",
  });
  const { isSubmitting, errors, dirtyFields } = formState;
  const hasDurations = hasChangingTime(task.activity);

  return (
    <form onSubmit={handleSubmit((data) => onSubmit(data, dirtyFields))}>
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <HeadingLarge title={task.activity.name} />
          {!hasDurations && (
            <div className="text-xs">
              <DurationLabel seconds={task.expected_seconds} />
            </div>
          )}
        </div>
        <Badge color={task.activity.category.color}>
          {task.activity.category.name}
        </Badge>
      </div>

      <br />

      {hasDurations && (
        <>
          <ExpectedTimeField
            onChange={expectedTime.onChange}
            options={task.activity.exp_seconds_options}
            seconds={expectedTime.value}
          />
          <br />
        </>
      )}

      <DateInput
        label="Scheduled"
        min={getToday()}
        registration={register("scheduled_at", {
          required: "Scheduled date is required.",
          min: {
            value: getToday(),
            message: "Date cannot be in the past.",
          },
        })}
        error={errors.scheduled_at?.message}
      />

      <br />

      <TextArea
        autoFocus={Boolean(!initialValues.note)}
        label="Notes"
        autoComplete="off"
        rows={4}
        registration={register("note", {
          maxLength: {
            value: 2000,
            message: "Note cannot exceed 2000 characters.",
          },
        })}
        description="Max 2000 characters"
        error={errors.note?.message}
      />

      <div className="flex justify-center">
        <Button type="submit" disabled={isSubmitting}>
          {`${UPDATE} ${TASK}`}
        </Button>
      </div>
    </form>
  );
};
