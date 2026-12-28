import { format, parse } from "date-fns";
import { ArrowUturnLeftIcon } from "@heroicons/react/24/solid";
import { useForm } from "react-hook-form";

import { IconButton } from "@/components/core/button/icon-button";
import { TimeInput } from "@/components/form/time-input/time-input";
import { wallClockTransform } from "@/components/form/time-input/utils/time-input-transforms";

interface Props {
  dayStart: string;
  startTime: string;
  onChange: (startTime: string) => void;
}

export const StartTimeControl = ({ dayStart, startTime, onChange }: Props) => {
  const { control, reset } = useForm({ values: { start_time: startTime } });

  return (
    <div className="flex items-center gap-1">
      <TimeInput
        control={control}
        name="start_time"
        label="Start at"
        hideLabel
        transform={wallClockTransform}
        rules={{
          onChange: ({ target }: { target: { value: string } }) =>
            onChange(target.value),
          onBlur: () => reset(),
        }}
      />
      {dayStart && startTime !== dayStart && (
        <ResetButton dayStart={dayStart} onReset={() => onChange(dayStart)} />
      )}
    </div>
  );
};

interface ResetButtonProps {
  dayStart: string;
  onReset: () => void;
}

const ResetButton = ({ dayStart, onReset }: ResetButtonProps) => {
  const label = `Reset to ${format(parse(dayStart, "HH:mm", new Date()), "h:mm a")}`;

  return (
    <IconButton aria-label={label} title={label} onClick={onReset}>
      <ArrowUturnLeftIcon className="size-5" aria-hidden />
    </IconButton>
  );
};
