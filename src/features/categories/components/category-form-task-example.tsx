import { type Control, useWatch } from "react-hook-form";

import type { CategoryFormValues } from "../types/category-form";
import { ExampleCompletedTask } from "@/features/tasks/components/example-completed-task";

import { TASK_STATUS } from "@/features/tasks/types/task";

type Props = {
  control: Control<CategoryFormValues>;
};

export const CategoryFormTaskExample = ({ control }: Props) => {
  const color = useWatch({ control, name: "color" });

  return (
    <ExampleCompletedTask
      task={{
        activity: {
          exp_seconds: 3800,
          exp_seconds_options: [],
          category: {
            id: 1,
            name: "Productive",
            color,
            created_at: "2024-01-01T00:00:00Z",
            updated_at: "2024-01-01T00:00:00Z",
            user_id: 1,
          },
          name: "Study",
          user_id: 1,
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T00:00:00Z",
          id: 1,
        },
        expected_seconds: 3800,
        note: "",
        optional_name: null,
        position: null,
        status: TASK_STATUS.COMPLETED,
        scheduled_at: null,
        start_time: "2024-01-01T00:00:00Z",
        end_time: "2024-01-01T01:24:00Z",
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
        id: 0,
        routine_application: null,
      }}
    />
  );
};
