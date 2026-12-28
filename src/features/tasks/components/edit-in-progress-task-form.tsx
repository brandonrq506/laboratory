import { useNavigate } from "@tanstack/react-router";
import { useUpdateTask } from "../api/tanstack/use-update-task";

import type { DirtyFields } from "@/types/core/form";
import type { InProgressFormType } from "../types/task-form";
import type { InProgressTaskAPI } from "../types/task";
import { InProgressTaskForm } from "./in-progress-task-form";
import { adjustInProgressStartTime } from "../utils/adjust-in-progress-start-time";
import { floorSeconds } from "@/utils/floor-seconds";

type Props = {
  task: InProgressTaskAPI;
};

export const EditInProgressTaskForm = ({ task }: Props) => {
  const navigate = useNavigate();
  const { mutate } = useUpdateTask();

  const handleSubmit = (
    data: InProgressFormType,
    dirtyFields: DirtyFields<InProgressFormType>,
  ) => {
    if (!data.activity) return;

    mutate({
      taskId: task.id,
      task: {
        activity_id: data.activity.value,
        start_time: dirtyFields.start_time
          ? floorSeconds(data.start_time).toISOString()
          : adjustInProgressStartTime(data.start_time).toISOString(),
        note: data.note,
        ...(dirtyFields.expected_seconds && {
          expected_seconds: data.expected_seconds,
        }),
      },
    });

    navigate({ to: "/timer" });
  };

  return (
    <InProgressTaskForm
      initialValues={{
        // Normalize to the "Z" format instantOnTransform emits so dirty-checking compares like with like.
        start_time: new Date(task.start_time).toISOString(),
        activity: {
          label: task.activity.name,
          value: task.activity.id,
        },
        expected_seconds: task.expected_seconds,
        note: task.note,
      }}
      task={task}
      onSubmit={handleSubmit}
    />
  );
};
