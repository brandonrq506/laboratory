import { useNavigateBack } from "@/hooks/use-navigate-back";

import { CreateCategoryForm } from "@/features/categories/components/create-category-form";
import { Modal } from "@/components/core/modal/modal";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils/get-page-title";

export const Route = createFileRoute("/__protected/settings/categories/new")({
  head: () => ({ meta: [{ title: getPageTitle("New Category") }] }),
  staticData: { modal: true },
  component: RouteComponent,
});

function RouteComponent() {
  const navigateBack = useNavigateBack({ fallback: "/settings/categories" });

  return (
    <div>
      <Modal isOpen={true} onClose={navigateBack}>
        <CreateCategoryForm />
      </Modal>
    </div>
  );
}
