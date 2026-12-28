import { useForm } from "react-hook-form";

import { ActivityComboBox } from "@/features/activities/components/activity-combo-box";
import { Button } from "@/components/core/button/button";
import { CategoryBadge } from "@/features/categories/components/category-badge";
import type { CompletedTaskAPI } from "../types/task";
import type { CompletedTaskFormType } from "../types/task-form";
import { TextArea } from "@/components/form/textarea/text-area";
import { TimeInput } from "@/components/form/time-input/time-input";
import { instantOnTransform } from "@/components/form/time-input/utils/time-input-transforms";

import { TASK } from "@/constants/entities";
import { UPDATE } from "@/constants/actions";

import { isAfter, parseISO } from "date-fns";

type Props = {
  initialValues: CompletedTaskFormType;
  onSubmit: (data: CompletedTaskFormType) => void;
  task: CompletedTaskAPI;
};

export const CompletedTaskForm = ({ initialValues, task, onSubmit }: Props) => {
  const { control, formState, getValues, handleSubmit, register } =
    useForm<CompletedTaskFormType>({
      values: initialValues,
    });
  const { isSubmitting, errors } = formState;

  return (
    <form
      onSubmit={handleSubmit((data) => onSubmit(data))}
      className="flex flex-col gap-y-2">
      <div className="flex items-center justify-between gap-2">
        <ActivityComboBox
          control={control}
          name="activity"
          hideLabel
          rules={{ required: "Please select an activity" }}
        />
        <CategoryBadge category={task.activity.category} />
      </div>

      <TimeInput
        label="Start Time"
        name="start_time"
        control={control}
        transform={instantOnTransform(task.start_time)}
        rules={{ required: "Start time is required." }}
      />

      <TimeInput
        label="End Time"
        name="end_time"
        control={control}
        transform={instantOnTransform(task.end_time)}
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
