import { DurationButtons } from "./duration-buttons";
import { formatSeconds } from "@/utils/duration";

interface Props {
  onChange: (seconds: number) => void;
  options: number[];
  seconds: number;
}

export const ExpectedTimeField = ({ onChange, options, seconds }: Props) => (
  <div>
    <p className="text-foreground text-sm leading-6 font-medium">
      Expected Time
      <output className="text-foreground-muted ml-2 font-normal tabular-nums">
        {formatSeconds(seconds)}
      </output>
    </p>
    <div className="mt-2 sm:w-fit">
      <DurationButtons
        label="Expected Time"
        onSelect={onChange}
        options={options}
        selected={seconds}
      />
    </div>
  </div>
);
