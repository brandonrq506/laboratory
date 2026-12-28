import { useDeleteCategory } from "@/features/categories/api/tanstack/use-delete-category";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useSuspenseQuery } from "@tanstack/react-query";

import { ProtectiveModal } from "@/components/core/modal/protective-modal";
import { categoryByIdQueryOptions } from "@/features/categories/api/queries";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/__protected/settings/categories/$categoryId/delete",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = Route.useNavigate();
  const navigateBack = useNavigateBack({ fallback: "/settings/categories" });

  const { categoryId } = Route.useParams();
  const { data } = useSuspenseQuery(categoryByIdQueryOptions(categoryId));
  const { mutate, isPending } = useDeleteCategory();

  const handleDelete = () => {
    mutate(categoryId, {
      onSuccess: () => navigate({ to: "/settings/categories", replace: true }),
    });
  };

  return (
    <ProtectiveModal
      isOpen={true}
      onClose={navigateBack}
      onConfirm={handleDelete}
      confirmValue={data.name}
      isPending={isPending}
      title="Delete Category"
      description="Deleting a category also deletes all its activities and their scheduled tasks, and removes them from all your routines. This action cannot be undone."
    />
  );
}
