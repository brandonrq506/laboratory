import { HttpResponse, http } from "msw";
import { screen, waitFor } from "@/test/test-utils";
import { apiRoutes } from "@/test/handlers/api-routes";
import { categories } from "@/test/store/categories";
import { renderAppAt } from "@/test/utils/render-app-at";
import { server } from "@/test/server";
import { userPreferences } from "@/test/store/user-preferences";

const [category] = categories;

it("shows the new name, without downloading the profile and the preferences again", async () => {
  let savedCategories = categories;
  const downloadProfile = vi.fn(() => undefined);
  const downloadPreferences = vi.fn(() => HttpResponse.json(userPreferences));
  server.use(
    http.get(apiRoutes.categories, () => HttpResponse.json(savedCategories)),
    http.get(apiRoutes.me, downloadProfile),
    http.get(apiRoutes.userPreferences, downloadPreferences),
    http.patch(apiRoutes.category, () => {
      const renamed = { ...category, name: "Deep work" };
      savedCategories = categories.with(0, renamed);
      return HttpResponse.json(renamed);
    }),
  );
  const { user } = renderAppAt(`/settings/categories/${category.id}/edit`);
  const name = await screen.findByRole("textbox", { name: /name/i });
  await waitFor(() => expect(downloadProfile).toHaveBeenCalledOnce());

  await user.clear(name);
  await user.type(name, "Deep work");
  await user.click(screen.getByRole("button", { name: "Update Category" }));

  expect(await screen.findByText("Deep work")).toBeInTheDocument();
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(downloadProfile).toHaveBeenCalledOnce();
  expect(downloadPreferences).toHaveBeenCalledOnce();
});
