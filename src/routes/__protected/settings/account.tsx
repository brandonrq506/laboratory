import { DayWindowSettings } from "@/features/day-windows/components/day-window-settings";
import { ThemeSelect } from "@/features/user-preferences/components/theme-select";
import { dayWindowsQueryOptions } from "@/features/day-windows/api/queries";
import { userPreferencesOptions } from "@/features/user-preferences/api/queries";

import { HeadingLarge } from "@/components/layout/headings/heading-large";
import { RemainingTimeToggle } from "@/features/user-preferences/components/remaining-time-toggle";
import { SidebarOpenToggle } from "@/features/user-preferences/components/sidebar-open-toggle";

import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils/get-page-title";

export const Route = createFileRoute("/__protected/settings/account")({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.query({ ...userPreferencesOptions(), staleTime: "static" }),
      queryClient.query({ ...dayWindowsQueryOptions(), staleTime: "static" }),
    ]),
  head: () => ({ meta: [{ title: getPageTitle("Account Settings") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <HeadingLarge title="Account Settings" />
      <br />
      <div className="space-y-6">
        <ThemeSelect />
        <RemainingTimeToggle />
        <SidebarOpenToggle />
        <DayWindowSettings />
      </div>
    </div>
  );
}
