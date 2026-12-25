import { SlashIcon, WifiIcon } from "@heroicons/react/24/solid";

export const OfflineIcon = () => (
  <span className="relative block">
    <WifiIcon aria-hidden className="size-5" />
    <SlashIcon aria-hidden className="absolute -inset-0.5 size-6" />
  </span>
);
