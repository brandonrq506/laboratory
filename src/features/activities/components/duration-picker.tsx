import { useController, useFormContext, useFormState } from "react-hook-form";
import { PlusIcon } from "@heroicons/react/20/solid";
import { useDisclosure } from "@/hooks/use-disclosure";
import { useRef } from "react";

import type {
  ActivityFormValues,
  DurationsInMinutes,
} from "../types/activity-form";
import {
  MAX_DURATIONS,
  MIN_DURATIONS,
  addDuration,
  isValidDuration,
  removeDuration,
} from "../utils/durations";
import { Button } from "@/components/core/button/button";
import { DurationOption } from "./duration-option";
import { NumberInput } from "@/components/form/number-input/number-input";
import { TimeError } from "./time-error";

import { ADD } from "@/constants/actions";

export const DurationPicker = () => {
  const { clearErrors, getValues, register, resetField, trigger } =
    useFormContext<ActivityFormValues>();
  const { errors } = useFormState<ActivityFormValues>({ name: "new_duration" });
  const {
    field: { onChange: setDurations, value: durations },
  } = useController<ActivityFormValues, "durations">({ name: "durations" });

  const { isOpen: isAdding, onClose, onOpen } = useDisclosure();
  const optionsRef = useRef<HTMLDivElement>(null);

  const canAdd = durations.options.length < MAX_DURATIONS;
  const canRemove = durations.options.length > MIN_DURATIONS;

  const changeOptionsAndFocus = (newDurations: DurationsInMinutes) => {
    setDurations(newDurations);
    optionsRef.current?.focus();
  };

  const remove = (minutes: number) => {
    clearErrors("new_duration");
    changeOptionsAndFocus(removeDuration(durations, minutes));
  };

  const finishAdding = async () => {
    const isValid = await trigger("new_duration", { shouldFocus: true });
    if (!isValid) return;

    const newDuration = getValues("new_duration");
    if (newDuration !== null) {
      changeOptionsAndFocus(addDuration(durations, newDuration));
    }

    resetField("new_duration");
    onClose();
  };

  const finishWithEnter = (event: React.KeyboardEvent) => {
    if (event.key !== "Enter") return;

    event.preventDefault();
    void finishAdding();
  };

  return (
    <div>
      <div
        ref={optionsRef}
        role="radiogroup"
        aria-label="Durations in minutes"
        tabIndex={-1}
        className="grid grid-cols-4 gap-2 outline-hidden">
        {durations.options.map((minutes) => (
          <DurationOption
            key={minutes}
            canRemove={canRemove}
            isUsual={minutes === durations.usual}
            minutes={minutes}
            onRemove={() => remove(minutes)}
            onSetUsual={() => setDurations({ ...durations, usual: minutes })}
          />
        ))}
        {canAdd && (
          <button
            type="button"
            aria-expanded={isAdding}
            aria-label="Add a duration"
            onClick={isAdding ? finishAdding : onOpen}
            className="text-primary-text border-foreground-faint aria-expanded:border-primary aria-expanded:bg-primary/5 focus-visible:outline-focus-ring flex h-11 cursor-pointer items-center justify-center gap-0.5 rounded-md border border-dashed font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-9">
            <PlusIcon className="size-4" aria-hidden />
            {ADD}
          </button>
        )}
      </div>

      <p className="text-foreground-subtle mt-2 text-sm font-light">
        Your pick will be your default duration.
      </p>

      {isAdding && (
        <div
          className="mt-3 flex items-stretch gap-2"
          onKeyDown={finishWithEnter}>
          <NumberInput
            autoFocus
            hideErrorMessage
            hideLabel
            className="w-28"
            label="New duration in minutes"
            placeholder="Minutes"
            error={errors.new_duration?.message}
            registration={register("new_duration", {
              onChange: () => clearErrors("new_duration"),
              setValueAs: (value: string | null) =>
                value === "" || value === null ? null : Number(value),
              validate: {
                isAllowed: (minutes) =>
                  minutes === null ||
                  isValidDuration(minutes) ||
                  "Durations go from 1 minute to under a day",
                isNew: (minutes) =>
                  minutes === null ||
                  !durations.options.includes(minutes) ||
                  "This duration is already there",
              },
            })}
          />
          <Button variant="secondary" onClick={finishAdding}>
            {ADD}
          </Button>
        </div>
      )}

      <TimeError message={errors.new_duration?.message} />
    </div>
  );
};
