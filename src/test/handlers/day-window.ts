import { HttpResponse, http } from "msw";
import type { DayWindowTimes } from "@/features/day-windows/types/day-window";
import { apiRoutes } from "./api-routes";
import { dayWindows } from "../store/day-windows";

export const dayWindowHandlers = [
  http.get(apiRoutes.dayWindows, () => HttpResponse.json(dayWindows)),
  http.put<{ dayOfWeek: string }, DayWindowTimes>(
    apiRoutes.dayWindow,
    async ({ params, request }) =>
      HttpResponse.json({
        day_of_week: Number(params.dayOfWeek),
        ...(await request.json()),
      }),
  ),
];
