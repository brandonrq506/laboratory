import { Dot, DurationLabel } from "@/components/core";
import { Link, getRouteApi } from "@tanstack/react-router";
import { DeleteTask } from "./delete-task";
import { Fragment } from "react/jsx-runtime";
import { TaskNotePreview } from "./task-note-preview";

import { getColorByName } from "@/features/colors/utils/get-color-by-name";

import type { ScheduledTaskAPI } from "../types/scheduled-task";

const routeApi = getRouteApi("/__protected/scheduled");

type Props = {
  task: ScheduledTaskAPI;
};

export const FutureScheduledTaskContent = ({ task }: Props) => {
  const { date } = routeApi.useSearch();
  const color = getColorByName(task.activity.category.color);

  return (
    <Fragment>
      <Link
        className="min-w-0 grow"
        to="/scheduled/$taskId"
        params={{ taskId: task.id }}
        search={{ date }}>
        <div className="flex items-center gap-1.5">
          <Dot sizeStyles="size-2" colorStyles={color.fillClass} />
          <p className="text-sm font-semibold">{task.activity.display_name}</p>
        </div>

        <div className="text-foreground-muted flex gap-2.5 text-xs whitespace-nowrap">
          <DurationLabel seconds={task.activity.exp_seconds} />
          <TaskNotePreview note={task.note} />
        </div>
      </Link>
      <DeleteTask taskId={task.id} />
    </Fragment>
  );
};
