import { ComboboxInput } from "@headlessui/react";
import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";
import { OfflineIcon } from "@/components/core/network/offline-icon";

import { useOnlineStatus } from "@/hooks/use-online-status";

interface Props {
  autoFocus: boolean;
  onChange: (query: string) => void;
  onKeyDown: React.KeyboardEventHandler;
  placeholder: string;
  query: string;
  ref: React.Ref<HTMLInputElement>;
}

export const AddTasksSearch = ({
  autoFocus,
  onChange,
  onKeyDown,
  placeholder,
  query,
  ref,
}: Props) => {
  const isOnline = useOnlineStatus();

  return (
    <label className="flex h-full min-w-0 flex-1 cursor-text items-center pl-4">
      <span className="text-foreground-subtle">
        {isOnline ? (
          <MagnifyingGlassIcon className="size-5" aria-hidden />
        ) : (
          <>
            <span className="sr-only">No Network</span>
            <OfflineIcon />
          </>
        )}
      </span>
      <ComboboxInput
        ref={ref}
        aria-label="Search"
        type="search"
        autoComplete="off"
        autoFocus={autoFocus}
        placeholder={placeholder}
        displayValue={() => query}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        className="text-foreground placeholder:text-foreground-subtle h-full min-w-0 flex-1 border-0 bg-transparent px-2 focus:ring-0 [&::-webkit-search-cancel-button]:hidden"
      />
    </label>
  );
};
