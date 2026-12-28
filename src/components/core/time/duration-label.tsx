import { ClockIcon } from "@heroicons/react/24/outline";

import { formatSeconds } from "@/utils/duration";

interface Props {
  seconds: number;
}

export const DurationLabel = ({ seconds }: Props) => (
  <div className="flex gap-1">
    <ClockIcon className="size-4" />
    <p className="tabular-nums">{formatSeconds(seconds)}</p>
  </div>
);
