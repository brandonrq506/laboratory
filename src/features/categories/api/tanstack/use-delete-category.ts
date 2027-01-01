import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCategory } from "../axios/delete-category";
import { invalidateQueries } from "@/utils/tanstack/helpers/invalidate-queries";
import { queriesShowingCategories } from "../queries";

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      invalidateQueries(queryClient, ...queriesShowingCategories);
    },
  });
};
