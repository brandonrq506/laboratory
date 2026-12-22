import { addStart, removeById } from "@/utils/array";
import {
  inProgressTasksQueryOptions,
  taskByIdQueryOptions,
  timerScheduledTasksQueryOptions,
  todayCompletedTasksQueryOptions,
} from "./queries";
import type { CompletedTaskAPI } from "../types/completed-task";
import type { InProgressTaskAPI } from "../types/in-progress-task";
import type { QueryClient } from "@tanstack/react-query";
import { transitionInProgressTaskToCompleted } from "../utils/transition-in-progress-task-to-completed";

import { TASK_STATUS } from "@/features/tasks/types/task-status";

interface StartParams {
  qc: QueryClient;
  task: InProgressTaskAPI;
}

export const promoteScheduledToInProgress = ({ qc, task }: StartParams) => {
  const inProgressKey = inProgressTasksQueryOptions().queryKey;
  const scheduledKey = timerScheduledTasksQueryOptions().queryKey;
  const detailKey = taskByIdQueryOptions(task.id).queryKey;

  // Add new in_progress task to in_progress cache
  qc.setQueryData(inProgressKey, [task]);

  // Remove now in_progress task from scheduled tasks cache
  qc.setQueryData(scheduledKey, (prev) => removeById(prev, task.id));

  // Update details cache in case user click on this task
  qc.setQueryData(detailKey, task);
};

interface CompleteParams {
  qc: QueryClient;
  task: CompletedTaskAPI;
}

export const completeInProgressTask = ({ qc, task }: CompleteParams) => {
  const completedKey = todayCompletedTasksQueryOptions().queryKey;
  const inProgressKey = inProgressTasksQueryOptions().queryKey;
  const detailKey = taskByIdQueryOptions(task.id).queryKey;

  // Add new completed task to the start of completed-tasks cache
  qc.setQueryData(completedKey, (tasks) => addStart(tasks, task));

  // Set in_progress to empty array
  qc.setQueryData(inProgressKey, []);

  // Update details cache in case user click on this task
  qc.setQueryData(detailKey, task);
};

interface ActivateParams {
  qc: QueryClient;
  taskIdToActivate: number;
  timestamp: string;
}

export const activateScheduledTask = ({
  qc,
  taskIdToActivate,
  timestamp,
}: ActivateParams) => {
  const inProgressKey = inProgressTasksQueryOptions().queryKey;
  const scheduledKey = timerScheduledTasksQueryOptions().queryKey;
  const inProgressCache = qc.getQueryData(inProgressKey);
  const inProgressTask = inProgressCache?.[0];

  if (inProgressTask) {
    const completedTask = transitionInProgressTaskToCompleted({
      task: inProgressTask,
      endTime: timestamp,
    });

    // Move current in_progress to the start of completed
    completeInProgressTask({ qc, task: completedTask });
  }

  const scheduledCache = qc.getQueryData(scheduledKey);
  const taskToActivate = scheduledCache?.find((t) => t.id === taskIdToActivate);

  if (taskToActivate) {
    const promoted: InProgressTaskAPI = {
      ...taskToActivate,
      status: TASK_STATUS.IN_PROGRESS,
      start_time: timestamp,
      end_time: null,
      position: null,
    };

    // Add activated task to in_progress and remove from scheduled
    promoteScheduledToInProgress({ qc, task: promoted });
  }
};
