import { useController, useForm, useWatch } from "react-hook-form";

import { ActivityComboBox } from "@/features/activities/components/activity-combo-box";
import { Button } from "@/components/core/button/button";
import { CategoryBadge } from "@/features/categories/components/category-badge";
import type { DirtyFields } from "@/types/core/form";
import { ExpectedTimeField } from "./expected-time-field";
import type { InProgressFormType } from "../types/task-form";
import type { InProgressTaskAPI } from "../types/task";
import { TextArea } from "@/components/form/textarea/text-area";
import { TimeInput } from "@/components/form/time-input/time-input";
import { hasChangingTime } from "@/features/activities/utils/has-changing-time";
import { instantOnTransform } from "@/components/form/time-input/utils/time-input-transforms";
import { usePickedActivity } from "../hooks/use-picked-activity";

import { TASK } from "@/constants/entities";
import { UPDATE } from "@/constants/actions";

import { isBefore, parseISO } from "date-fns";
import { floorSeconds } from "@/utils/floor-seconds";

type Props = {
  initialValues: InProgressFormType;
  onSubmit: (
    data: InProgressFormType,
    dirtyFields: DirtyFields<InProgressFormType>,
  ) => void;
  task: InProgressTaskAPI;
};

export const InProgressTaskForm = ({
  initialValues,
  task,
  onSubmit,
}: Props) => {
  const { control, formState, getValues, handleSubmit, register, resetField } =
    useForm<InProgressFormType>({ values: initialValues });
  const { isSubmitting, errors, dirtyFields } = formState;

  const { field: expectedTime } = useController({
    control,
    name: "expected_seconds",
  });
  const { followActivity, pickedActivity } = usePickedActivity({
    pickedOption: useWatch({ control, name: "activity" }),
    resetExpectedTime: (seconds) =>
      resetField("expected_seconds", { defaultValue: seconds }),
    task,
  });

  return (
    <form
      onSubmit={handleSubmit((data) => onSubmit(data, dirtyFields))}
      className="flex flex-col gap-y-2">
      <div className="flex items-center justify-between gap-2">
        <ActivityComboBox
          control={control}
          name="activity"
          hideLabel
          rules={{
            onChange: () => followActivity(getValues("activity")),
            required: "Please select an activity",
          }}
        />
        <CategoryBadge category={task.activity.category} />
      </div>

      {pickedActivity && hasChangingTime(pickedActivity) && (
        <ExpectedTimeField
          onChange={expectedTime.onChange}
          options={pickedActivity.exp_seconds_options}
          seconds={expectedTime.value}
        />
      )}

      <TimeInput
        control={control}
        label="Start Time"
        name="start_time"
        transform={instantOnTransform(task.start_time)}
        rules={{
          required: "Start time is required.",
          validate: {
            isPast: (v) => {
              // Flooring startTime and not 'now' to ensure even within the same minute, it is in the past.
              const startTime = floorSeconds(parseISO(v));
              const now = new Date();

              return (
                isBefore(startTime, now) || "Start time must be in the past"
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
