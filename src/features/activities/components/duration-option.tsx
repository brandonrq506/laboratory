import { IconButton } from "@/components/core/button/icon-button";
import { XMarkIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";

interface Props {
  canRemove: boolean;
  isUsual: boolean;
  minutes: number;
  onRemove: () => void;
  onSetUsual: () => void;
}

export const DurationOption = ({
  canRemove,
  isUsual,
  minutes,
  onRemove,
  onSetUsual,
}: Props) => (
  <div
    className={clsx(
      "relative flex h-11 items-center justify-center rounded-md font-semibold tabular-nums ring-inset sm:h-9 sm:text-sm",
      "has-[input:focus-visible]:outline-focus-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
      isUsual
        ? "bg-accent-subtle text-accent-strong ring-accent ring-2"
        : "text-foreground ring-input-border ring-1",
    )}>
    <input
      type="radio"
      name="usual_duration"
      value={minutes}
      aria-label={`${minutes} minutes`}
      checked={isUsual}
      onChange={onSetUsual}
      className="absolute inset-0 size-full cursor-pointer opacity-0"
    />
    <span aria-hidden>{minutes}</span>
    {canRemove && (
      <IconButton
        aria-label={`Remove ${minutes} minutes`}
        onClick={onRemove}
        size="xs"
        variant="subtleOutline"
        className="relative -mr-2 ml-1.5 grid h-full w-6 content-center justify-start">
        <XMarkIcon className="size-4" aria-hidden />
      </IconButton>
    )}
  </div>
);
