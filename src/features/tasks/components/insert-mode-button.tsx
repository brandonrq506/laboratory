import {
  BarsArrowDownIcon,
  BarsArrowUpIcon,
} from "@heroicons/react/24/outline";

import { INSERT_MODE, type InsertMode } from "../types/task";
import { IconButton } from "@/components/core/button/icon-button";

interface Props {
  insertMode: InsertMode;
  itemsName: string;
  onChange: (insertMode: InsertMode) => void;
}

export const InsertModeButton = ({
  insertMode,
  itemsName,
  onChange,
}: Props) => {
  const isAppending = insertMode === INSERT_MODE.APPEND;
  const label = `New ${itemsName} go to the ${isAppending ? "bottom" : "top"}`;
  const Icon = isAppending ? BarsArrowDownIcon : BarsArrowUpIcon;

  const keepSearchFocused = (event: React.MouseEvent) => event.preventDefault();

  return (
    <IconButton
      aria-label={label}
      className="grid size-11 shrink-0 place-items-center"
      onClick={() =>
        onChange(isAppending ? INSERT_MODE.PREPEND : INSERT_MODE.APPEND)
      }
      onMouseDown={keepSearchFocused}
      shape="circle"
      title={label}
      variant="blackOutline">
      <Icon className="size-6" aria-hidden />
    </IconButton>
  );
};
