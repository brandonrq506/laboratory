import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteCategory } from "../axios/delete-category";

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
};
