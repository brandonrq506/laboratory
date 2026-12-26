import { scrollIntoView } from "../utils/scroll-into-view";

interface Props {
  message?: string;
}

export const TimeError = ({ message }: Props) => (
  <div role="alert">
    {message && (
      <p
        ref={scrollIntoView}
        className="text-danger-text mt-2 scroll-mb-4 text-sm font-light">
        {message}
      </p>
    )}
  </div>
);
