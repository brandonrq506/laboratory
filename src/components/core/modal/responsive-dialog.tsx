import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import clsx from "clsx";

import { useAreaAboveKeyboard } from "@/hooks";

interface Props {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
}

/**
 * A sheet on a phone, a centered box on a computer.
 * Its top edge ignores the keyboard, so a search box at the top never moves or gets covered.
 */
export const ResponsiveDialog = ({ children, onClose, title }: Props) => {
  const areaAboveKeyboard = useAreaAboveKeyboard();

  return (
    <Dialog open aria-label={title} onClose={onClose} className="relative z-10">
      <DialogBackdrop className="bg-overlay/50 fixed inset-0 transition-opacity duration-200 starting:opacity-0" />

      <div
        className="pt-safe-12 sm:pt-safe-4 fixed inset-0 flex justify-center sm:items-center sm:pb-4"
        style={areaAboveKeyboard}>
        <DialogPanel
          className={clsx(
            "bg-elevated flex w-full flex-col overflow-hidden rounded-t-2xl shadow-xl",
            "transition duration-200 ease-out starting:translate-y-full",
            "sm:h-128 sm:max-h-full sm:max-w-lg sm:rounded-lg sm:starting:translate-y-0 sm:starting:scale-95 sm:starting:opacity-0",
            !areaAboveKeyboard && "pb-safe",
          )}>
          {children}
        </DialogPanel>
      </div>
    </Dialog>
  );
};
