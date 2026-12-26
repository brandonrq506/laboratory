import { Combobox, ComboboxOptions } from "@headlessui/react";
import { Suspense, useRef, useState } from "react";

import {
  IconButton,
  Loading,
  QueryStatusIndicator,
  ResponsiveDialog,
} from "@/components/core";
import { ActivityOptions } from "./activity-options";
import type { ActivityWithCategory } from "@/features/activities/types/activity";
import { AddTasksSearch } from "./add-tasks-search";
import { CreateActivityModal } from "@/features/activities/components";
import { InsertModeButton } from "./insert-mode-button";
import type { MutationStatus } from "@tanstack/react-query";
import { XMarkIcon } from "@heroicons/react/24/outline";

import { INSERT_MODE, type InsertMode } from "../types/task";
import { CLOSE } from "@/constants/actions";
import { ignoreSelectionChanges } from "../utils/ignore-selection-changes";
import { useNavigate } from "@tanstack/react-router";

interface Props {
  itemsName: string;
  newActivityName?: string;
  newActivityStatus: MutationStatus;
  onActivityCreated: (
    activity: ActivityWithCategory,
    insertMode: InsertMode,
  ) => void;
  onClose: () => void;
  renderActivity: (
    activity: ActivityWithCategory,
    insertMode: InsertMode,
  ) => React.ReactNode;
  renderRoutines: (query: string, insertMode: InsertMode) => React.ReactNode;
  resetNewActivityStatus: () => void;
  title: string;
}

/**
 * The searchable pop-up for adding activities and routines to a list, such as a day or a routine.
 * It stays open after each one, and can create an activity that doesn't exist yet.
 */
export const AddDialog = ({
  itemsName,
  newActivityName,
  newActivityStatus,
  onActivityCreated,
  onClose,
  renderActivity,
  renderRoutines,
  resetNewActivityStatus,
  title,
}: Props) => {
  const [query, setQuery] = useState("");
  const [insertMode, setInsertMode] = useState<InsertMode>(INSERT_MODE.APPEND);
  const searchRef = useRef<HTMLInputElement>(null);
  const hasOnScreenKeyboard = window.matchMedia?.("(pointer: coarse)").matches;
  const navigate = useNavigate();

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
          <QueryStatusIndicator
            status={newActivityStatus}
            reset={resetNewActivityStatus}
          />
          <InsertModeButton
            insertMode={insertMode}
            itemsName={itemsName}
            onChange={setInsertMode}
          />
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
            {renderRoutines(query, insertMode)}
            <ActivityOptions
              query={query}
              onCreate={(newActivity) =>
                navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, newActivity }),
                })
              }
              renderActivity={(activity) =>
                renderActivity(activity, insertMode)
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
              onActivityCreated(activity, insertMode);
              onClose();
            }}
          />
        )}
      </Suspense>
    </ResponsiveDialog>
  );
};
