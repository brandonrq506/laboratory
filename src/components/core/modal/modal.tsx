import { useDeferredValue } from "react";
import { useKeyboardVisible } from "@/hooks/use-keyboard-visible";

import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import clsx from "clsx";

export type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
};

export const Modal = ({ isOpen, onClose, children }: ModalProps) => {
  const isKeyboardVisible = useKeyboardVisible();
  // Headless UI plays its opening animation only when a mounted dialog opens.
  const isShown = useDeferredValue(isOpen, false);

  return (
    <Dialog open={isShown} onClose={onClose} className="relative z-10">
      <DialogBackdrop
        transition
        className="bg-overlay/50 fixed inset-0 transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
      />

      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div
          className={clsx(
            "pt-safe-4 pb-safe-4 sm:pt-safe sm:pb-safe flex min-h-full justify-center px-4 text-center sm:items-center sm:px-0",
            isKeyboardVisible ? "items-start" : "items-end",
          )}>
          <DialogPanel
            transition
            className="bg-elevated relative w-full max-w-md transform overflow-hidden rounded-lg px-4 pt-5 pb-4 text-left shadow-xl transition-all data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in sm:my-8 sm:max-w-lg sm:p-6 sm:data-closed:translate-y-0 sm:data-closed:scale-95">
            {children}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
};
