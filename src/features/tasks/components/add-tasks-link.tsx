import { ADD } from "@/constants/actions";
import { AddLink } from "@/components/core/button/add-link";
import { TASKS } from "@/constants/entities";
import { linkOptions } from "@tanstack/react-router";

interface Props {
  date?: string;
}

export const AddTasksLink = ({ date }: Props) => {
  const target = date
    ? linkOptions({ to: "/scheduled/add", search: { date } })
    : linkOptions({ to: "/timer/add" });

  return <AddLink {...target} aria-label={`${ADD} ${TASKS}`} />;
};
