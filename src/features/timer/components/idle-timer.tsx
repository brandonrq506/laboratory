import { useCreateStartTask } from "@/features/tasks/api/tanstack/use-create-start-task";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useOnlineStatus } from "@/hooks/use-online-status";

import { ActivityComboBoxWithDot } from "@/features/activities/components/activity-combo-box-with-dot";
import { IdleTimerButton } from "./idle-timer-button";
import type { Option } from "@/types/core/option";
import { floorMilliseconds } from "@/utils/floor-milliseconds";

import { TASK_STATUS } from "@/features/tasks/types/task";

type FormValues = {
  activity_id: Option | null;
};

export const IdleTimer = () => {
  const isOnline = useOnlineStatus();
  const { mutateAsync, isError } = useCreateStartTask();
  const { control, formState, handleSubmit, setFocus } = useForm<FormValues>({
    defaultValues: {
      activity_id: null,
    },
  });

  const { isSubmitting } = formState;

  const onSubmit = async (data: FormValues) => {
    if (!isOnline) return;

    if (data.activity_id) {
      await mutateAsync({
        activity_id: data.activity_id.value,
        status: TASK_STATUS.IN_PROGRESS,
        start_time: floorMilliseconds(new Date()).toISOString(),
      });
    }
  };

  useEffect(() => setFocus("activity_id"), [setFocus]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex items-center gap-2">
      <div className="w-full">
        <ActivityComboBoxWithDot
          hideErrorMessage
          hideLabel
          control={control}
          name="activity_id"
          rules={{
            required: "Activity is required",
          }}
        />
      </div>

      <p className="text-foreground-muted tabular-nums">0:00:00</p>

      <IdleTimerButton
        isError={isError}
        isOnline={isOnline}
        isPending={isSubmitting}
      />
    </form>
  );
};
