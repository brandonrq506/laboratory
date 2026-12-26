import { ROUTINES_ENDPOINT, apiV1 } from "@/libs/axios";

interface Props {
  routine_id: number;
  routine_item_id: number;
  new_position: number;
}

export const moveRoutineItem = async ({
  routine_item_id,
  new_position,
  routine_id,
}: Props) => {
  const URL = `${ROUTINES_ENDPOINT}/${routine_id}/items/move_drag`;
  await apiV1.patch(URL, {
    routine_item_id,
    new_position,
  });
};
