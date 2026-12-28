import { HeadingLarge } from "@/components/layout/headings/heading-large";
import { SectionUnderConstruction } from "@/components/layout/section-under-construction";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils/get-page-title";

export const Route = createFileRoute("/__protected/settings/notifications")({
  head: () => ({ meta: [{ title: getPageTitle("Notification Settings") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <HeadingLarge title="Notification Settings" />
      <br />
      <SectionUnderConstruction />
    </div>
  );
}
