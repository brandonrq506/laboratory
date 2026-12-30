import { ArrowPathIcon, PlayIcon } from "@heroicons/react/24/solid";
import { IconButton } from "@/components/core/button/icon-button";
import { Loading } from "@/components/core/loading/loading";
import { OfflineIcon } from "@/components/core/network/offline-icon";

/*
This should be implemented like RunningTimerButton once we have optimistic update to start and create task endpoint

Props - IsError: boolean;
isPending - No longer needed
isOnline - Just use "useOnlineStatus" from inside instead of passing it as prop
*/

interface Props {
  isError: boolean;
  isOnline: boolean;
  isPending: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}

export const IdleTimerButton = ({
  isPending,
  isError,
  isOnline,
  ref,
}: Props) => {
  if (!isOnline) {
    return (
      <IconButton shape="circle" variant="primary" disabled>
        <span className="sr-only">No Network button</span>
        <OfflineIcon />
      </IconButton>
    );
  }

  if (isPending) {
    return (
      <IconButton shape="circle" variant="primary" disabled={true}>
        <Loading sizeStyles="size-5" />
      </IconButton>
    );
  }

  return (
    <IconButton
      ref={ref}
      type="submit"
      shape="circle"
      variant="primary"
      className="relative overflow-visible before:absolute before:-inset-2 before:content-['']">
      <span className="sr-only">{isError ? "Retry" : "Start"} Button</span>
      {!isError && <PlayIcon aria-hidden className="size-5" />}
      {isError && <ArrowPathIcon aria-hidden className="size-5" />}
    </IconButton>
  );
};
