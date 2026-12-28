import { FormProvider, useForm } from "react-hook-form";

import { Button } from "@/components/core/button/button";
import type { DirtyFields } from "@/types/core/form";
import type { InProgressFormType } from "../types/task-form";
import type { InProgressTaskAPI } from "../types/task";
import { TaskActivityFields } from "./task-activity-fields";
import { TextArea } from "@/components/form/textarea/text-area";
import { TimeInput } from "@/components/form/time-input/time-input";
import { instantOnTransform } from "@/components/form/time-input/utils/time-input-transforms";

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
  const methods = useForm<InProgressFormType>({ values: initialValues });
  const { control, formState, handleSubmit, register } = methods;
  const { isSubmitting, errors, dirtyFields } = formState;

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit((data) => onSubmit(data, dirtyFields))}
        className="flex flex-col gap-y-2">
        <TaskActivityFields task={task} />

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
    </FormProvider>
  );
};
