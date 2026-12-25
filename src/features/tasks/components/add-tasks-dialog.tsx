import { Combobox, ComboboxOptions } from "@headlessui/react";
import { Suspense, useRef, useState } from "react";
import { format, parseISO } from "date-fns";

import {
  IconButton,
  Loading,
  QueryStatusIndicator,
  ResponsiveDialog,
} from "@/components/core";
import { ActivityOptions } from "./activity-options";
import { AddTasksSearch } from "./add-tasks-search";
import { CreateActivityModal } from "@/features/activities/components";
import { InsertModeButton } from "./insert-mode-button";
import { RoutineOptions } from "./routine-options";
import { XMarkIcon } from "@heroicons/react/24/outline";

import { INSERT_MODE, type InsertMode } from "../types/task";
import { CLOSE } from "@/constants/actions";
import { ignoreSelectionChanges } from "../utils/ignore-selection-changes";
import { localDateToUtc } from "@/utils";
import { useCreateScheduledTask } from "../api/tanstack/use-create-scheduled-task";
import { useNavigate } from "@tanstack/react-router";

interface Props {
  date?: string;
  newActivityName?: string;
  onClose: () => void;
}

export const AddTasksDialog = ({ date, newActivityName, onClose }: Props) => {
  const [query, setQuery] = useState("");
  const [insertMode, setInsertMode] = useState<InsertMode>(INSERT_MODE.APPEND);
  const searchRef = useRef<HTMLInputElement>(null);
  const hasOnScreenKeyboard = window.matchMedia?.("(pointer: coarse)").matches;
  const navigate = useNavigate();
  const { mutate: addNewActivity, reset, status } = useCreateScheduledTask();

  const placement = { insertMode, scheduledAt: date && localDateToUtc(date) };
  const title = `Add to ${date ? format(parseISO(date), "EEE, MMM d") : "today"}`;

  const runChosenAction = ([action]: (() => void)[]) => {
    action();
    searchRef.current?.select();
  };

  return (
    <ResponsiveDialog title={title} onClose={onClose}>
      <Combobox multiple value={[]} onChange={runChosenAction}>
        <div className="flex h-15 shrink-0 items-center gap-1 border-b pr-2">
          <AddTasksSearch
            ref={hasOnScreenKeyboard ? ignoreSelectionChanges : searchRef}
            autoFocus={!hasOnScreenKeyboard}
            placeholder={`${title}…`}
            query={query}
            onChange={setQuery}
          />
          <QueryStatusIndicator status={status} reset={reset} />
          <InsertModeButton insertMode={insertMode} onChange={setInsertMode} />
          <IconButton
            aria-label={CLOSE}
            className="grid size-11 shrink-0 place-items-center"
            onClick={onClose}
            shape="circle"
            variant="blackOutline">
            <XMarkIcon className="size-6" aria-hidden />
          </IconButton>
        </div>
        <ComboboxOptions
          static
          modal={false}
          className="flex-1 overflow-y-auto overscroll-contain p-2">
          <Suspense fallback={<Loading className="mx-auto my-10" />}>
            <RoutineOptions placement={placement} query={query} />
            <ActivityOptions
              placement={placement}
              query={query}
              onCreate={(newActivity) =>
                navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, newActivity }),
                })
              }
            />
          </Suspense>
        </ComboboxOptions>
      </Combobox>

      <Suspense>
        {newActivityName !== undefined && (
          <CreateActivityModal
            name={newActivityName}
            onClose={onClose}
            onCreated={(activity) => {
              addNewActivity({ activity, ...placement });
              onClose();
            }}
          />
        )}
      </Suspense>
    </ResponsiveDialog>
  );
};
