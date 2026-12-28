import { ArrowsPointingOutIcon } from "@heroicons/react/24/outline";
import { Link } from "@tanstack/react-router";

export const FocusScreenLink = () => (
  <Link
    to="/focus"
    aria-label="Open Focus Screen"
    className="text-foreground-faint hover:text-foreground-muted focus-visible:ring-primary-text relative rounded-lg p-1.5 outline-hidden transition before:absolute before:-inset-2 before:content-[''] focus-visible:ring-2">
    <ArrowsPointingOutIcon aria-hidden className="size-5" />
  </Link>
);
