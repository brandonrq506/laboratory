import { ComboboxOption } from "@headlessui/react";
import { PlusIcon } from "@heroicons/react/20/solid";

import { ACTIVITY } from "@/constants/entities";
import type { AddableChoice } from "../types/addable-choice";
import { CREATE } from "@/constants/actions";
import { useOnlineStatus } from "@/hooks/use-online-status";

interface Props {
  name: string;
  onCreate: () => void;
}

export const CreateActivityOption = ({ name, onCreate }: Props) => {
  const isOnline = useOnlineStatus();

  return (
    <ComboboxOption
      value={{ add: onCreate } satisfies AddableChoice}
      disabled={!isOnline}
      className="text-primary-text data-focus:bg-surface-hover flex h-13 cursor-pointer items-center gap-2 rounded-md px-2 data-disabled:cursor-not-allowed data-disabled:opacity-50 sm:h-11">
      <PlusIcon className="size-5 shrink-0" aria-hidden />
      <span className="truncate">
        {CREATE} {name ? `'${name}'` : ACTIVITY}
      </span>
    </ComboboxOption>
  );
};
