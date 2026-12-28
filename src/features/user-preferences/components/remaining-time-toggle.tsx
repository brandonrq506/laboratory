import { useUpdateUserPreference } from "../api/tanstack/use-update-user-preference";
import { useUserPreference } from "../hooks/use-user-preference";

import { Toggle } from "@/components/core/toggle/toggle";

import { USER_PREFERENCE_KEY } from "@/features/user-preferences/types/user-preference";

export const RemainingTimeToggle = () => {
  const remaining_time = useUserPreference(
    USER_PREFERENCE_KEY.SHOW_REMAINING_TIME,
  );
  const { mutate } = useUpdateUserPreference();

  if (remaining_time === undefined) return null;

  const value = remaining_time.value === "true";

  return (
    <Toggle
      checked={value}
      onChange={(value) =>
        mutate({
          key: USER_PREFERENCE_KEY.SHOW_REMAINING_TIME,
          value: `${value}`,
        })
      }
      label="Show Remaining Time"
      description="Show time left instead of time elapsed for in-progress tasks."
    />
  );
};
