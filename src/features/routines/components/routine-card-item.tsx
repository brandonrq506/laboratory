import { ROUTINE_ITEM_TYPE, type RoutineItem } from "../types/routine";
import { Badge } from "@/components/core/badge/badge";
import { RainbowBadge } from "@/components/core/badge/rainbow-badge";
import { formatSeconds } from "@/utils/duration";

interface Props {
  item: RoutineItem;
}

export const RoutineCardItem = ({ item }: Props) => {
  return (
    <div className="my-1 flex justify-between">
      <div className="flex items-center gap-x-2">
        {item.type === ROUTINE_ITEM_TYPE.ACTIVITY ? (
          <>
            <Badge color={item.category_color}>{item.item_name}</Badge>
            <span className="text-foreground-subtle text-xs">
              {item.category_name}
            </span>
          </>
        ) : (
          <RainbowBadge>{item.item_name}</RainbowBadge>
        )}
      </div>
      <div>
        <span className="text-xs">{formatSeconds(item.item_exp_seconds)}</span>
      </div>
    </div>
  );
};
