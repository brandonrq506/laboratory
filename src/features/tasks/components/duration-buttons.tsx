import { clsx } from "clsx";
import { secondsToRoundedMinutes } from "@/utils/duration";

interface Props {
  disabled?: boolean;
  label: string;
  onSelect: (seconds: number) => void;
  options: number[];
  selected: number;
}

export const DurationButtons = ({
  disabled,
  label,
  onSelect,
  options,
  selected,
}: Props) => (
  <div role="group" aria-label={label} className="flex shrink-0 gap-1">
    {options.map((seconds) => {
      const minutes = secondsToRoundedMinutes(seconds);
      const isSelected = seconds === selected;

      return (
        // Headless UI takes the role away from anything in its lists without an explicit one.
        <button
          key={seconds}
          type="button"
          role="button"
          aria-current={isSelected}
          aria-label={`${minutes} minutes`}
          disabled={disabled}
          onClick={() => onSelect(seconds)}
          className={clsx(
            "h-11 min-w-10 flex-1 cursor-pointer touch-manipulation rounded-md px-1 text-sm tabular-nums ring-1 ring-inset sm:h-8",
            "focus-visible:ring-focus-ring outline-hidden focus-visible:ring-2",
            "disabled:cursor-not-allowed disabled:opacity-50",
            isSelected
              ? "bg-accent-subtle text-accent-strong ring-accent font-semibold"
              : "bg-elevated text-foreground ring-input-border hover:bg-surface-hover",
          )}>
          {minutes}
        </button>
      );
    })}
  </div>
);
