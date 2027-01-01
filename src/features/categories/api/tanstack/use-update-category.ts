import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateQueries } from "@/utils/tanstack/helpers/invalidate-queries";
import { queriesShowingCategories } from "../queries";
import { updateCategory } from "../axios/update-category";

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCategory,
    onSuccess: () => {
      invalidateQueries(queryClient, ...queriesShowingCategories);
    },
  });
};
