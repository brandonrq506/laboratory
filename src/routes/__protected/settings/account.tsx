import { ThemeSelect } from "@/features/user-preferences/components/theme-select";
import { userPreferencesOptions } from "@/features/user-preferences/api/queries";

import {
  RemainingTimeToggle,
  SidebarOpenToggle,
} from "@/features/user-preferences/components";
import { HeadingLarge } from "@/components/layout";

import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils";

export const Route = createFileRoute("/__protected/settings/account")({
  loader: ({ context: { queryClient } }) =>
    queryClient.query({
      ...userPreferencesOptions(),
      staleTime: "static",
    }),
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
      </div>
    </div>
  );
}
