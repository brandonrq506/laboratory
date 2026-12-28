import { useDisclosure } from "@/hooks/use-disclosure";

import { Outlet, createFileRoute } from "@tanstack/react-router";
import { CreateTaskForm } from "@/features/tasks/components/create-task-form";
import { DateFilter } from "@/components/core/date/date-filter";
import { HeadingLarge } from "@/components/layout/headings/heading-large";
import { HistoryTaskList } from "./-components/history-task-list";
import { Modal } from "@/components/core/modal/modal";
import { PlusIcon } from "@heroicons/react/24/solid";

import { getPageTitle } from "@/utils/get-page-title";
import { historyTasksQueryOptions } from "@/features/tasks/api/queries";
import { redirectHistoryFutureDate } from "@/utils/task-date-routing";
import { validateDateSearch } from "@/utils/search/validate-date-search";

type HistorySearch = {
  date: string;
};

export const Route = createFileRoute("/__protected/history")({
  validateSearch: (search): HistorySearch => {
    return validateDateSearch(search.date);
  },
  loaderDeps: ({ search: { date } }) => ({ date }),
  beforeLoad: ({ search: { date } }) => redirectHistoryFutureDate(date),
  loader: ({ context: { queryClient }, deps: { date } }) =>
    queryClient.query({
      ...historyTasksQueryOptions(date),
      staleTime: "static",
    }),
  head: () => ({ meta: [{ title: getPageTitle("History") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  const { date } = Route.useSearch();
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <div>
      <HeadingLarge title="Tasks" />
      <div className="mb-2 flex w-full items-center justify-between">
        <DateFilter
          label="Date Filter"
          hideLabel
          className="w-full"
          value={date}
        />
        <button type="button" onClick={onOpen}>
          <span className="sr-only">Add Task</span>
          <PlusIcon className="text-primary-text size-5" aria-hidden />
        </button>
      </div>
      <HistoryTaskList />
      <Modal isOpen={isOpen} onClose={onClose}>
        <CreateTaskForm date={date} onClose={onClose} />
      </Modal>
      <Outlet />
    </div>
  );
}
