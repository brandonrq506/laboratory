import { useUpdateUserPreference } from "../api/tanstack/use-update-user-preference";
import { useUserPreference } from "../hooks/use-user-preference";

import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { IconButton } from "@/components/core/button/icon-button";

import { USER_PREFERENCE_KEY } from "@/features/user-preferences/types/user-preference";

export const DesktopSidebarToggle = () => {
  const sidebar_open = useUserPreference(USER_PREFERENCE_KEY.SIDEBAR_OPEN);
  const { mutate } = useUpdateUserPreference();

  if (sidebar_open === undefined) return null;

  const isOpen = sidebar_open.value === "true";

  const handleToggle = () => {
    mutate({ key: USER_PREFERENCE_KEY.SIDEBAR_OPEN, value: `${!isOpen}` });
  };

  return (
    <IconButton
      onClick={handleToggle}
      variant="blackOutline"
      className="border-border bg-surface hover:bg-surface-subtle top-safe-4 absolute right-0 z-10 translate-x-1/2 rounded-full border shadow-sm transition-all"
      title={isOpen ? "Collapse sidebar" : "Expand sidebar"}
      shape="circle"
      size="sm">
      {isOpen ? (
        <ArrowLeftIcon className="size-4" />
      ) : (
        <ArrowRightIcon className="size-4" />
      )}
    </IconButton>
  );
};
