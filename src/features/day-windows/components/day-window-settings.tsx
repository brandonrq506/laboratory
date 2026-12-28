import { DayWindowRow } from "./day-window-row";
import { HeadingSmall } from "@/components/layout/headings/heading-small";
import { clsx } from "clsx";

import { ISO_DAY } from "../types/day-window";
import { dayWindowsQueryOptions } from "../api/queries";
import { useSuspenseQuery } from "@tanstack/react-query";

export const DayWindowSettings = () => {
  const { data: dayWindows } = useSuspenseQuery(dayWindowsQueryOptions());

  return (
    <section className="max-w-sm">
      <HeadingSmall title="Day Window" />
      <ul className="mt-2 space-y-2">
        {dayWindows.map((dayWindow) => (
          <li
            key={dayWindow.day_of_week}
            className={clsx(
              dayWindow.day_of_week === ISO_DAY.SATURDAY && "pt-6",
            )}>
            <DayWindowRow dayWindow={dayWindow} />
          </li>
        ))}
      </ul>
    </section>
  );
};
