import { TASKS } from "@/constants/entities";

interface Props {
  count: number;
}

export const TaskCountLabel = ({ count }: Props) => (
  <p>
    {count} {TASKS.toLowerCase()}
  </p>
);
