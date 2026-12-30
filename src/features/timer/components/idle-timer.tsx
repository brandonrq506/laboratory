import { useEffect, useRef } from "react";
import { useCreateStartTask } from "@/features/tasks/api/tanstack/use-create-start-task";
import { useForm } from "react-hook-form";
import { useOnlineStatus } from "@/hooks/use-online-status";

import { ActivityDurationComboBox } from "./activity-duration-combo-box";
import { IdleTimerButton } from "./idle-timer-button";
import type { StartTaskForm } from "@/features/tasks/types/task-form";
import { floorMilliseconds } from "@/utils/floor-milliseconds";

import { TASK_STATUS } from "@/features/tasks/types/task";

export const IdleTimer = () => {
  const isOnline = useOnlineStatus();
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const { mutateAsync, isError } = useCreateStartTask();
  const { control, formState, handleSubmit, setFocus } = useForm<StartTaskForm>(
    {
      defaultValues: {
        activity: null,
      },
    },
  );

  const { isSubmitting } = formState;

  const onSubmit = async ({ activity }: StartTaskForm) => {
    if (!isOnline) return;

    if (activity) {
      await mutateAsync({
        activity_id: activity.value,
        expected_seconds: activity.expectedSeconds,
        status: TASK_STATUS.IN_PROGRESS,
        start_time: floorMilliseconds(new Date()).toISOString(),
      });
    }
  };

  useEffect(() => setFocus("activity"), [setFocus]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex items-center gap-2">
      <div className="w-full">
        <ActivityDurationComboBox
          control={control}
          focusOnDurationClick={startButtonRef}
        />
      </div>

      <p className="text-foreground-muted tabular-nums">0:00:00</p>

      <IdleTimerButton
        ref={startButtonRef}
        isError={isError}
        isOnline={isOnline}
        isPending={isSubmitting}
      />
    </form>
  );
};
