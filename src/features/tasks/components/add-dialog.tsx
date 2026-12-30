import { Combobox, ComboboxOptions } from "@headlessui/react";
import { Suspense, useRef, useState } from "react";

import { ActivityOptions } from "./activity-options";
import type { ActivityWithCategory } from "@/features/activities/types/activity";
import { AddTasksSearch } from "./add-tasks-search";
import type { AddableChoice } from "../types/addable-choice";
import { CreateActivityForm } from "@/features/activities/components/create-activity-form";
import { DialogCloseButton } from "@/components/core/modal/dialog-close-button";
import { InsertModeButton } from "./insert-mode-button";
import { Loading } from "@/components/core/loading/loading";
import type { MutationStatus } from "@tanstack/react-query";
import { QueryStatusIndicator } from "@/components/core/query-status-indicator/query-status-indicator";
import { ResponsiveDialog } from "@/components/core/modal/responsive-dialog";

import { INSERT_MODE, type InsertMode } from "../types/task";
import { ACTIVITY } from "@/constants/entities";
import { ADD } from "@/constants/actions";
import { ignoreSelectionChanges } from "../utils/ignore-selection-changes";
import { useNavigate } from "@tanstack/react-router";
import { usePickedDuration } from "../hooks/use-picked-duration";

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
    pickedSeconds?: number,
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

  const add = (choice: AddableChoice, expectedSeconds?: number) => {
    choice.add(expectedSeconds);
    searchRef.current?.select();
  };

  const { clearPickedDuration, getPickedSeconds, handleKeyDown } =
    usePickedDuration({ onEnterWithPickedDuration: add });

  const results = (
    <ComboboxOptions
      static
      modal={false}
      onClickCapture={clearPickedDuration}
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
            renderActivity(activity, insertMode, getPickedSeconds(activity))
          }
        />
      </Suspense>
    </ComboboxOptions>
  );

  return (
    <ResponsiveDialog title={title} onClose={onClose}>
      <Combobox<AddableChoice, true>
        multiple
        value={[]}
        onChange={([choice]) => add(choice)}>
        {({ activeOption }) => (
          <>
            <div className="flex h-15 shrink-0 items-center gap-1 border-b pr-2">
              <AddTasksSearch
                ref={hasOnScreenKeyboard ? ignoreSelectionChanges : searchRef}
                autoFocus={!hasOnScreenKeyboard}
                placeholder={`${title}…`}
                query={query}
                onChange={setQuery}
                onKeyDown={(event) => handleKeyDown(event, activeOption)}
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
              <DialogCloseButton />
            </div>
            {results}
          </>
        )}
      </Combobox>

      <Suspense>
        {newActivityName !== undefined && (
          <ResponsiveDialog
            hasHeader
            title={`${ADD} ${ACTIVITY}`}
            onClose={onClose}>
            <CreateActivityForm
              initialValues={{ name: newActivityName }}
              onCreated={(activity) => {
                onActivityCreated(activity, insertMode);
                onClose();
              }}
            />
          </ResponsiveDialog>
        )}
      </Suspense>
    </ResponsiveDialog>
  );
};
