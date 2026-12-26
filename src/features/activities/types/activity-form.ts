import type { Option } from "@/types/core";

export type ActivityFormValues = {
  category_id: Option | null;
  name: string;
  exp_time_hours: number;
  exp_time_minutes: number;
};
