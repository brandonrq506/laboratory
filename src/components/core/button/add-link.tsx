import { Link, type LinkProps } from "@tanstack/react-router";
import { PlusIcon } from "@heroicons/react/24/solid";

type Props = LinkProps & { "aria-label": string };

export const AddLink = (props: Props) => (
  <Link
    {...props}
    className="text-primary-text hover:text-primary-text-hover focus-visible:ring-primary-text grid size-11 place-items-center rounded-full outline-hidden transition focus-visible:ring-2">
    <PlusIcon className="size-6" aria-hidden />
  </Link>
);
