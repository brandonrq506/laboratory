import { formatDatetimeTo12hTime } from "@/utils/format-datetime-to-12h-time";

interface Props {
  date?: Date;
}

export const StartTimeLabel = ({ date }: Props) =>
  date && <p className="tabular-nums">{formatDatetimeTo12hTime(date)}</p>;
