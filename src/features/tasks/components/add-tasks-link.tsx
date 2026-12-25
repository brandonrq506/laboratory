import { Link, linkOptions } from "@tanstack/react-router";
import { PlusIcon } from "@heroicons/react/24/solid";

import { ADD } from "@/constants/actions";
import { TASKS } from "@/constants/entities";

interface Props {
  date?: string;
}

export const AddTasksLink = ({ date }: Props) => {
  const target = date
    ? linkOptions({ to: "/scheduled/add", search: { date } })
    : linkOptions({ to: "/timer/add" });

  return (
    <Link
      {...target}
      aria-label={`${ADD} ${TASKS}`}
      className="text-primary-text hover:text-primary-text-hover focus-visible:ring-primary-text grid size-11 place-items-center rounded-full outline-hidden transition focus-visible:ring-2">
      <PlusIcon className="size-6" aria-hidden />
    </Link>
  );
};
