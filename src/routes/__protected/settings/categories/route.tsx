import { useSuspenseQuery } from "@tanstack/react-query";

import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { CategoryBadge } from "@/features/categories/components/category-badge";
import { NewCategoryButton } from "@/features/categories/components/new-category-button";
import { PageHeaderWithActions } from "@/components/layout/headings/page-header-with-actions";
import { categoryListQueryOptions } from "@/features/categories/api/queries";
import { getPageTitle } from "@/utils/get-page-title";

export const Route = createFileRoute("/__protected/settings/categories")({
  loader: ({ context: { queryClient } }) =>
    queryClient.query({
      ...categoryListQueryOptions(),
      staleTime: "static",
    }),
  head: () => ({ meta: [{ title: getPageTitle("Category Settings") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  const { data } = useSuspenseQuery(categoryListQueryOptions());

  return (
    <div>
      <PageHeaderWithActions
        title="Category Settings"
        className="mb-2"
        actions={<NewCategoryButton />}
      />

      <div className="flex flex-wrap items-center gap-2">
        {data.map((category) => {
          return (
            <Link
              from="/settings/categories"
              to="$categoryId/edit"
              params={{ categoryId: category.id }}
              key={category.id}>
              <CategoryBadge category={category} />
            </Link>
          );
        })}
      </div>

      <Outlet />
    </div>
  );
}
