import { ComboboxOption } from "@headlessui/react";
import type { MutationStatus } from "@tanstack/react-query";

import { Dot, QueryStatusIndicator } from "@/components/core";
import { useOnlineStatus } from "@/hooks";

const ROUTINE_DOT_STYLES =
  "ring-foreground-subtle rounded-full fill-white ring-1 dark:ring-white";

interface Props {
  dotStyles?: string;
  name: string;
  onAdd: () => void;
  reset: () => void;
  status: MutationStatus;
}

export const AddableOption = ({
  dotStyles = ROUTINE_DOT_STYLES,
  name,
  onAdd,
  reset,
  status,
}: Props) => {
  const isOnline = useOnlineStatus();

  return (
    <ComboboxOption
      value={onAdd}
      disabled={!isOnline || status === "pending"}
      className="text-foreground data-focus:bg-surface-hover flex h-13 cursor-pointer touch-manipulation items-center gap-2 rounded-md px-2 data-disabled:cursor-not-allowed data-disabled:opacity-50 sm:h-11">
      <div className="grid size-5 shrink-0 place-items-center">
        {status === "idle" ? (
          <Dot colorStyles={dotStyles} sizeStyles="size-2.5" />
        ) : (
          <QueryStatusIndicator status={status} reset={reset} />
        )}
      </div>
      <span className="truncate">{name}</span>
    </ComboboxOption>
  );
};
