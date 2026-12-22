import { DAY_WINDOWS_ENDPOINT } from "@/libs/axios";
import { getDayWindows } from "./axios/get-day-windows";
import { queryOptions } from "@tanstack/react-query";

export const dayWindowsQueryOptions = () =>
  queryOptions({
    queryKey: [DAY_WINDOWS_ENDPOINT],
    queryFn: ({ signal }) => getDayWindows(signal),
  });
