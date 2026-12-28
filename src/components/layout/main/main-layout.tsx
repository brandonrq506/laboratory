import { useDisclosure } from "@/hooks/use-disclosure";
import { useUserPreference } from "@/features/user-preferences/hooks/use-user-preference";

import { Bars3Icon } from "@heroicons/react/24/outline";
import { Fragment } from "react/jsx-runtime";
import { Header } from "./header";
import { IconButton } from "../../core/button/icon-button";
import { LinkedInProfile } from "../../core/social/linked-in-profile";
import { NetworkBadge } from "../../core/network/network-badge";
import { Outlet } from "@tanstack/react-router";
import { Sidebar } from "./sidebar/sidebar";
import clsx from "clsx";

import { USER_PREFERENCE_KEY } from "@/features/user-preferences/types/user-preference";

export const MainLayout = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const sidebarPreference = useUserPreference(USER_PREFERENCE_KEY.SIDEBAR_OPEN);
  const isDesktopSidebarOpen = sidebarPreference?.value === "true";

  return (
    <Fragment>
      <Sidebar isOpen={isOpen} onClose={onClose} />

      <Header>
        <IconButton
          onClick={onOpen}
          className="text-foreground-secondary -m-2.5 p-2.5 lg:hidden">
          <span className="sr-only">Open sidebar</span>
          <Bars3Icon className="h-6 w-6" aria-hidden="true" />
        </IconButton>
        <div className="text-foreground flex-1 text-sm leading-6 font-semibold">
          Laboratory
        </div>
        <LinkedInProfile />
      </Header>

      <main
        className={clsx(
          "pb-safe-6 lg:pt-safe-6 pt-6 transition-all",
          isDesktopSidebarOpen ? "lg:pl-72" : "lg:pl-20",
        )}>
        <div className="px-4 sm:px-6">{<Outlet />}</div>
        <NetworkBadge />
      </main>
    </Fragment>
  );
};
