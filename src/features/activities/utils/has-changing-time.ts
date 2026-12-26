import type { ActivityWithCategory } from "../types/activity";

export const hasChangingTime = ({
  exp_seconds_options,
}: Pick<ActivityWithCategory, "exp_seconds_options">) =>
  exp_seconds_options.length > 0;
