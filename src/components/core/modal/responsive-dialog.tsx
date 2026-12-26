import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import clsx from "clsx";

import { DialogCloseButton } from "./dialog-close-button";
import { useAreaAboveKeyboard } from "@/hooks";
import { useDeferredValue } from "react";

interface Props {
  children: React.ReactNode;
  fitsContentOnComputer?: boolean;
  hasHeader?: boolean;
  onClose: () => void;
  title: string;
}

/**
 * A sheet on a phone, a centered box on a computer.
 * Its top edge ignores the keyboard, so a search box at the top never moves or gets covered.
 */
export const ResponsiveDialog = ({
  children,
  fitsContentOnComputer = false,
  hasHeader = false,
  onClose,
  title,
}: Props) => {
  const areaAboveKeyboard = useAreaAboveKeyboard();
  // Headless UI leaves the page behind reachable when a dialog mounts already open.
  const isOpen = useDeferredValue(true, false);

  return (
    <Dialog
      open={isOpen}
      aria-label={title}
      onClose={onClose}
      className="relative z-10">
      <DialogBackdrop className="bg-overlay/50 fixed inset-0 transition-opacity duration-200 starting:opacity-0" />

      <div
        className="pt-safe-12 sm:pt-safe-4 fixed inset-0 flex justify-center sm:items-center sm:pb-4"
        style={areaAboveKeyboard}>
        <DialogPanel
          className={clsx(
            "bg-elevated flex w-full flex-col overflow-hidden rounded-t-2xl shadow-xl",
            "transition duration-200 ease-out starting:translate-y-full",
            "sm:max-h-full sm:max-w-lg sm:rounded-lg sm:starting:translate-y-0 sm:starting:scale-95 sm:starting:opacity-0",
            !fitsContentOnComputer && "sm:h-128",
            !areaAboveKeyboard && "pb-safe",
          )}>
          {hasHeader ? (
            <>
              <div className="flex h-15 shrink-0 items-center justify-between border-b pr-2 pl-4">
                <DialogTitle className="text-foreground truncate text-lg font-semibold">
                  {title}
                </DialogTitle>
                <DialogCloseButton />
              </div>
              <div className="overflow-y-auto overscroll-contain p-4">
                {children}
              </div>
            </>
          ) : (
            children
          )}
        </DialogPanel>
      </div>
    </Dialog>
  );
};
