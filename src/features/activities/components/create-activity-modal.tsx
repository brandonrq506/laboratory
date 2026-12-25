import { useSuspenseQuery } from "@tanstack/react-query";

import type { ActivityWithCategory } from "../types/activity";
import { CreateActivityForm } from "./create-activity-form";
import { Modal } from "@/components/core";
import { categoryListQueryOptions } from "@/features/categories/api/queries";
import { getFirstCategoryAsOption } from "@/features/categories/utils";

interface Props {
  name?: string;
  onClose: () => void;
  onCreated?: (activity: ActivityWithCategory) => void;
}

export const CreateActivityModal = ({
  name = "",
  onClose,
  onCreated,
}: Props) => {
  const { data: categories } = useSuspenseQuery(categoryListQueryOptions());

  return (
    <Modal isOpen onClose={onClose}>
      <CreateActivityForm
        initialValues={{
          name,
          exp_time_minutes: 30,
          category_id: getFirstCategoryAsOption(categories),
          max_time_hours: 1,
        }}
        onCreated={onCreated}
      />
    </Modal>
  );
};
