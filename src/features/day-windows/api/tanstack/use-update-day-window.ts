import { useMutation, useQueryClient } from "@tanstack/react-query";

import { dayWindowsQueryOptions } from "../queries";
import { replaceDayWindow } from "../../utils/replace-day-window";
import { updateDayWindow } from "../axios/update-day-window";

const { queryKey } = dayWindowsQueryOptions();

export const useUpdateDayWindow = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateDayWindow,
    onMutate: async (dayWindow) => {
      await queryClient.cancelQueries({ queryKey });

      const previous = queryClient
        .getQueryData(queryKey)
        ?.find(({ day_of_week }) => day_of_week === dayWindow.day_of_week);

      queryClient.setQueryData(
        queryKey,
        (old) => old && replaceDayWindow(old, dayWindow),
      );

      return { previous };
    },
    onError: (_, __, context) => {
      const previous = context?.previous;
      if (!previous) return;

      queryClient.setQueryData(
        queryKey,
        (old) => old && replaceDayWindow(old, previous),
      );
    },
  });
};
