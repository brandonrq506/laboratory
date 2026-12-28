import { type ReactNode, useState } from "react";

import {
  CheckIcon,
  ChevronUpDownIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/20/solid";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Field,
  Label,
} from "@headlessui/react";
import { clsx } from "clsx";

import type { EnhancedOption, Option } from "@/types/core/option";
import type { ComboBoxType } from "./types";
import { filterOptions } from "./utils/filter-options";

type ComboBoxRHFProps = {
  value: Option | null;
  onChange: (value: Option | null) => void;
  onBlur: () => void;
  name: string;
  ref: React.RefCallback<HTMLInputElement>;
  error?: string;
};

type ComboBoxWithRendererProps<T = unknown> = ComboBoxRHFProps &
  Omit<ComboBoxType, "options"> & {
    options: EnhancedOption<T>[];
    renderOption?: (option: EnhancedOption<T>) => ReactNode;
  };

export function ComboBoxWithRenderer<T = unknown>({
  ref,
  description,
  hideErrorMessage = false,
  hideLabel = false,
  label,
  options,
  showAsterisk = false,
  value,
  onChange,
  onBlur,
  name,
  error,
  renderOption,
}: ComboBoxWithRendererProps<T>) {
  const [query, setQuery] = useState("");

  const finalOptions = filterOptions(query, options);

  return (
    <Field>
      <Label
        className={clsx(
          "text-foreground block text-sm leading-6 font-medium",
          hideLabel && "sr-only",
        )}>
        {label}
        {showAsterisk && <span className="text-danger-strong ml-2">*</span>}
      </Label>
      <Combobox
        as="div"
        by="value"
        value={value}
        onChange={onChange}
        onClose={() => setQuery("")}>
        <div className={clsx("relative", !hideLabel && "mt-2")}>
          <ComboboxInput
            className={clsx(
              "bg-surface text-foreground ring-input-border focus:ring-focus-ring w-full rounded-md border-0 py-1.5 pr-10 pl-3 shadow-xs ring-1 ring-inset focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6",
              error &&
                "text-invalid-text ring-invalid-border placeholder:text-invalid-placeholder focus:ring-danger-ring",
            )}
            onBlur={onBlur}
            name={name}
            ref={ref}
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
            displayValue={(option: Option | null) => option?.label ?? ""}
            aria-invalid={Boolean(error)}
          />
          <ComboboxButton className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-hidden">
            <span className="sr-only">ComboBox button</span>
            {!error && (
              <ChevronUpDownIcon
                className="text-foreground-faint size-5"
                aria-hidden="true"
              />
            )}
            {error && (
              <ExclamationCircleIcon
                className="text-danger-text-hover size-5"
                aria-hidden="true"
              />
            )}
          </ComboboxButton>

          {finalOptions.length > 0 && (
            <ComboboxOptions
              anchor={{ to: "bottom", padding: "1.5rem", gap: "0.5rem" }}
              className="bg-elevated ring-border-subtle absolute z-10 mt-1 w-[var(--input-width)] overflow-auto rounded-md py-1 text-base shadow-lg ring-1 focus:outline-hidden sm:text-sm">
              {finalOptions.map((option) => (
                <ComboboxOption
                  key={option.value}
                  value={option}
                  disabled={option.disabled}
                  className="group text-foreground data-focus:bg-selection data-focus:text-selection-foreground relative cursor-default py-1.5 pr-9 pl-3 select-none data-disabled:cursor-not-allowed data-disabled:opacity-60">
                  {/* Custom content if provided, otherwise fallback to default */}
                  {renderOption ? (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 data-selected:font-semibold">
                        {renderOption(option)}
                      </div>
                    </div>
                  ) : (
                    <span className="block truncate data-selected:font-semibold">
                      {option.label}
                    </span>
                  )}
                  <span className="text-accent group-data-focus:text-selection-foreground absolute inset-y-0 right-0 hidden items-center pr-4 group-data-selected:flex">
                    <CheckIcon className="size-5" aria-hidden="true" />
                  </span>
                </ComboboxOption>
              ))}
            </ComboboxOptions>
          )}
        </div>
      </Combobox>
      {description && !error && (
        <p className="text-foreground-subtle mt-2 text-sm font-light">
          {description}
        </p>
      )}
      {error && !hideErrorMessage && (
        <p role="alert" className="text-danger-text mt-2 text-sm font-light">
          {error}
        </p>
      )}
    </Field>
  );
}
