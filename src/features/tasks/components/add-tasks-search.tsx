import { SlashIcon, WifiIcon } from "@heroicons/react/24/outline";
import { ComboboxInput } from "@headlessui/react";
import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";

import { useOnlineStatus } from "@/hooks";

interface Props {
  autoFocus: boolean;
  onChange: (query: string) => void;
  placeholder: string;
  query: string;
  ref: React.Ref<HTMLInputElement>;
}

export const AddTasksSearch = ({
  autoFocus,
  onChange,
  placeholder,
  query,
  ref,
}: Props) => {
  const isOnline = useOnlineStatus();

  return (
    <label className="flex h-full flex-1 cursor-text items-center pl-4">
      <span className="text-foreground-subtle relative">
        {isOnline ? (
          <MagnifyingGlassIcon className="size-5" aria-hidden />
        ) : (
          <>
            <span className="sr-only">No Network</span>
            <WifiIcon className="size-5" aria-hidden />
            <SlashIcon className="absolute inset-0 size-5" aria-hidden />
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
        value={query}
        onChange={(event) => onChange(event.target.value)}
        className="text-foreground placeholder:text-foreground-subtle h-full min-w-0 flex-1 border-0 bg-transparent px-2 focus:ring-0"
      />
    </label>
  );
};
