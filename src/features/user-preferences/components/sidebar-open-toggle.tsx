import { useUpdateUserPreference } from "../api/tanstack/use-update-user-preference";
import { useUserPreference } from "../hooks/use-user-preference";

import { Toggle } from "@/components/core/toggle/toggle";

import { USER_PREFERENCE_KEY } from "@/features/user-preferences/types/user-preference";

export const SidebarOpenToggle = () => {
  const sidebar_open = useUserPreference(USER_PREFERENCE_KEY.SIDEBAR_OPEN);
  const { mutate } = useUpdateUserPreference();

  if (sidebar_open === undefined) return null;

  const value = sidebar_open.value === "true";

  return (
    <Toggle
      checked={value}
      onChange={(value) =>
        mutate({ key: USER_PREFERENCE_KEY.SIDEBAR_OPEN, value: `${value}` })
      }
      label="Sidebar Open"
      description="Display sidebar icons and text labels"
    />
  );
};
