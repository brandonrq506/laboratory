import { CLOSE } from "@/constants/actions";
import { CloseButton } from "@headlessui/react";
import { IconButton } from "../button/icon-button";
import { XMarkIcon } from "@heroicons/react/24/outline";

export const DialogCloseButton = () => (
  <CloseButton
    as={IconButton}
    aria-label={CLOSE}
    className="grid size-11 shrink-0 place-items-center"
    shape="circle"
    variant="blackOutline">
    <XMarkIcon className="size-6" aria-hidden />
  </CloseButton>
);
