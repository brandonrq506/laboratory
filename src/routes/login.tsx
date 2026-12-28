import {
  type NavigateOptions,
  createFileRoute,
  redirect,
  useRouter,
} from "@tanstack/react-router";
import { Card } from "@/components/layout/card";
import { HeadingLarge } from "@/components/layout/headings/heading-large";
import { LoginForm } from "@/features/auth/components/login-form";
import { getPageTitle } from "@/utils/get-page-title";
import { validateRedirectSearch } from "@/utils/search/validate-redirect-search";

const TIMER_PATH: NavigateOptions["to"] = "/timer";

interface LoginSearch {
  redirect?: string;
}

export const Route = createFileRoute("/login")({
  validateSearch: (search): LoginSearch => validateRedirectSearch(search),
  beforeLoad: ({ context, search }) => {
    if (context.auth.isAuth) {
      throw redirect({ to: search.redirect ?? TIMER_PATH });
    }
  },
  head: () => ({ meta: [{ title: getPageTitle("Login") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  const router = useRouter();
  const navigate = Route.useNavigate();
  const search = Route.useSearch();

  const redirectPath = search.redirect ?? TIMER_PATH;

  const handleLoginSuccess = async () => {
    await router.invalidate();
    await navigate({ to: redirectPath, replace: true });
  };

  return (
    <div className="pt-safe pb-safe flex h-screen items-center justify-center px-4 sm:px-0">
      <Card className="min-h-fit w-full sm:max-w-lg">
        <HeadingLarge title="Login" />
        <br />
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      </Card>
    </div>
  );
}
