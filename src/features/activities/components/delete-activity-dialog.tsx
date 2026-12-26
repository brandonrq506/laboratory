import { ProtectiveModal } from "@/components/core";
import { useDeleteActivity } from "../api/tanstack/use-delete-activity";

import { ACTIVITY } from "@/constants/entities";
import { DELETE } from "@/constants/actions";

import type { ActivityWithCategory } from "../types/activity";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  activity: ActivityWithCategory;
};

export const DeleteActivityDialog = ({ isOpen, onClose, activity }: Props) => {
  const { mutate, isPending } = useDeleteActivity();

  const handleDelete = () => {
    mutate(activity.id, {
      onSuccess: () => onClose(),
    });
  };

  return (
    <ProtectiveModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleDelete}
      confirmValue={activity.display_name.trim() || activity.name}
      isPending={isPending}
      title={`${DELETE} ${ACTIVITY}`}
      description="Deleting an activity also deletes its scheduled tasks and removes it from all your routines. This action cannot be undone."
    />
  );
};
