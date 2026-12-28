import { useUserPreference } from "@/features/user-preferences/hooks/use-user-preference";

import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  TransitionChild,
} from "@headlessui/react";

import { DesktopSidebarToggle } from "@/features/user-preferences/components/desktop-sidebar-toggle";
import { Items } from "./items";
import { LinkedInProfile } from "@/components/core/social/linked-in-profile";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { Username } from "@/features/user/components/username";
import { XMarkIcon } from "@heroicons/react/24/outline";
import appLogo from "@/assets/app_logo.png";
import clsx from "clsx";

import { USER_PREFERENCE_KEY } from "@/features/user-preferences/types/user-preference";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const sidebarPreference = useUserPreference(USER_PREFERENCE_KEY.SIDEBAR_OPEN);
  const isDesktopSidebarOpen = sidebarPreference?.value === "true";

  return (
    <>
      {/* Mobile Sidebar */}
      <Dialog
        open={isOpen}
        onClose={onClose}
        className="relative z-50 lg:hidden">
        <DialogBackdrop
          transition
          className="bg-sidebar-overlay/80 fixed inset-0 transition-opacity duration-300 ease-linear data-closed:opacity-0"
        />

        <div className="fixed inset-0 flex">
          <DialogPanel
            transition
            className="relative mr-16 flex w-full max-w-xs flex-1 transform transition duration-300 ease-in-out data-closed:-translate-x-full">
            <TransitionChild>
              <div className="pt-safe-5 absolute top-0 left-full flex w-16 justify-center duration-300 ease-in-out data-closed:opacity-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="-m-2.5 p-2.5">
                  <span className="sr-only">Close sidebar</span>
                  <XMarkIcon
                    aria-hidden="true"
                    className="text-overlay-foreground h-6 w-6"
                  />
                </button>
              </div>
            </TransitionChild>
            {/* Sidebar component, swap this element with another sidebar if you like */}
            <div className="bg-surface pt-safe pb-safe-2 flex grow flex-col gap-y-5 overflow-y-auto px-6">
              <div className="flex h-16 shrink-0 items-center">
                <img
                  alt="App Logo"
                  src={appLogo}
                  className="h-8 w-auto rounded-md"
                />
              </div>
              <nav className="flex flex-1 flex-col">
                <ul role="list" className="flex flex-1 flex-col gap-y-7">
                  <Items onClose={onClose} isMobile={true} />
                  <li className="mt-auto mb-4 flex items-center justify-between">
                    <div className="flex gap-2">
                      <LinkedInProfile />
                      <Username />
                    </div>
                    <LogoutButton />
                  </li>
                </ul>
              </nav>
            </div>
          </DialogPanel>
        </div>
      </Dialog>

      {/* Desktop Sidebar */}
      <div
        className={clsx(
          "relative hidden lg:fixed lg:inset-y-0 lg:flex lg:flex-col",
          isDesktopSidebarOpen ? "lg:w-72" : "lg:w-20",
        )}>
        {/* Sidebar component, swap this element with another sidebar if you like */}
        <div
          className={clsx(
            "border-border bg-surface pt-safe pb-safe flex grow flex-col gap-y-5 overflow-y-auto border-r transition-all",
            isDesktopSidebarOpen ? "px-6" : "px-3",
          )}>
          <div className="flex h-16 shrink-0 items-center justify-center">
            <img
              alt="App Logo"
              src={appLogo}
              className="h-8 w-auto rounded-md"
            />
          </div>
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <Items onClose={onClose} isMobile={false} />
              <li
                className={clsx(
                  "mt-auto mb-4 flex items-center",
                  isDesktopSidebarOpen ? "justify-between" : "justify-center",
                )}>
                <div
                  className={clsx(
                    "flex gap-2",
                    !isDesktopSidebarOpen && "hidden",
                  )}>
                  <LinkedInProfile />
                  <Username />
                </div>
                <LogoutButton />
              </li>
            </ul>
          </nav>
        </div>
        <DesktopSidebarToggle />
      </div>
    </>
  );
};
