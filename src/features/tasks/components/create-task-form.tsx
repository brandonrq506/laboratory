import { useCreateTask } from "../api/tanstack/use-create-task";

import type { NewTaskForm as FormType } from "../types/task-form";
import { NewTaskForm } from "./new-task-form";

import { parse, startOfToday } from "date-fns";
import { instantOnTransform } from "@/components/form/time-input/utils/time-input-transforms";

import { TASK_STATUS } from "@/features/tasks/types/task";

type CreateTaskFormProps = {
  date: string;
  defaultTime?: string;
  onClose: () => void;
};

export const CreateTaskForm = ({
  date: dateParam,
  defaultTime = "00:00",
  onClose,
}: CreateTaskFormProps) => {
  const { mutate, isError, isPending } = useCreateTask();

  const date = parse(dateParam, "yyyy-MM-dd", startOfToday());
  const defaultInstant = instantOnTransform(date).output(defaultTime);

  const handleSubmit = (data: FormType) => {
    if (!data.activity) return;

    mutate(
      {
        activity_id: data.activity.value,
        start_time: data.start_time,
        end_time: data.end_time,
        status: data.status,
        note: data.note,
      },
      { onSuccess: onClose },
    );
  };

  return (
    <NewTaskForm
      date={date}
      isError={isError}
      isPending={isPending}
      onSubmit={handleSubmit}
      initialValues={{
        activity: null,
        end_time: defaultInstant,
        start_time: defaultInstant,
        status: TASK_STATUS.COMPLETED,
        note: "",
      }}
    />
  );
};
