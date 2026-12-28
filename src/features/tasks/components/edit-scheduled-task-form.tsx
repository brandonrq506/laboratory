import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useUpdateTask } from "../api/tanstack/use-update-task";

import type { NavigateOptions } from "@tanstack/react-router";
import { ScheduledTaskForm } from "./scheduled-task-form";

import { localDateToUtc, utcToLocalDate } from "@/utils/date-conversion";

import type { DirtyFields } from "@/types/core/form";
import type { ScheduleForm } from "../types/task-form";
import type { ScheduledTaskAPI } from "../types/task";

interface Props {
  task: ScheduledTaskAPI;
  fallbackNavigation: NavigateOptions["to"];
}

export const EditScheduledTaskForm = ({ task, fallbackNavigation }: Props) => {
  const { mutate } = useUpdateTask();
  const navigateBack = useNavigateBack({ fallback: fallbackNavigation });

  const handleSubmit = (
    data: ScheduleForm,
    dirtyFields: DirtyFields<ScheduleForm>,
  ) => {
    mutate({
      taskId: task.id,
      task: {
        note: data.note,
        scheduled_at: dirtyFields.scheduled_at
          ? localDateToUtc(data.scheduled_at)
          : task.scheduled_at,
        ...(dirtyFields.expected_seconds && {
          expected_seconds: data.expected_seconds,
        }),
      },
    });

    navigateBack();
  };

  return (
    <ScheduledTaskForm
      task={task}
      onSubmit={handleSubmit}
      initialValues={{
        expected_seconds: task.expected_seconds,
        note: task.note,
        scheduled_at: utcToLocalDate(task.scheduled_at),
      }}
    />
  );
};
