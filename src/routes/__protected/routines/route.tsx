import { useSuspenseQuery } from "@tanstack/react-query";

import { EyeIcon, EyeSlashIcon, PlusIcon } from "@heroicons/react/24/outline";
import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { PageHeaderWithActions } from "@/components/layout/headings/page-header-with-actions";
import { ResponsiveButton } from "@/components/core/button/responsive-button";
import { ResponsiveLinkButton } from "@/components/core/button/responsive-link-button";
import { routineListQueryOptions } from "@/features/routines/api/queries";

import { ADD } from "@/constants/actions";
import { ROUTINE } from "@/constants/entities";
import { RoutineCard } from "@/features/routines/components/routine-card";
import { getPageTitle } from "@/utils/get-page-title";

interface RoutinesSearch {
  hidden?: true;
}

export const Route = createFileRoute("/__protected/routines")({
  validateSearch: ({ hidden }: Record<string, unknown>): RoutinesSearch => ({
    hidden: hidden === true || undefined,
  }),
  loader: ({ context: { queryClient } }) =>
    queryClient.query({
      ...routineListQueryOptions(),
      staleTime: "static",
    }),
  head: () => ({ meta: [{ title: getPageTitle("Routines") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  const { data } = useSuspenseQuery(routineListQueryOptions());
  const { hidden: showHidden } = Route.useSearch();
  const navigate = Route.useNavigate();

  const btnText = showHidden ? "Show Visible" : "Show Hidden";
  const Icon = showHidden ? EyeIcon : EyeSlashIcon;
  const title = showHidden ? "Hidden Routines" : "Routines";

  const routinesToShow = showHidden
    ? data.filter((routine) => routine.hidden_at)
    : data.filter((routine) => !routine.hidden_at);

  return (
    <div>
      <PageHeaderWithActions
        title={title}
        className="mb-2"
        actions={
          <>
            <ResponsiveLinkButton
              to="/routines/new"
              search={{ hidden: showHidden }}
              size="lg"
              startIcon={<PlusIcon className="size-5" aria-hidden />}>
              {`${ADD} ${ROUTINE}`}
            </ResponsiveLinkButton>
            <ResponsiveButton
              onClick={() =>
                navigate({
                  search: { hidden: showHidden ? undefined : true },
                  replace: true,
                })
              }
              startIcon={<Icon className="size-5" aria-hidden />}>
              {btnText}
            </ResponsiveButton>
          </>
        }
      />

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {routinesToShow.map((routine) => {
          return (
            <Link
              key={routine.id}
              to="/routines/$routineId/edit"
              params={{ routineId: routine.id }}
              className="max-h-56 w-full xl:max-w-md">
              <RoutineCard routine={routine} />
            </Link>
          );
        })}
      </div>

      <Outlet />
    </div>
  );
}
