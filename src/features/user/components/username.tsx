import { useUser } from "../api/tanstack/use-user";

import { formatUsername } from "../utils/format-username";

export const Username = () => {
  const { data, isSuccess } = useUser();

  if (!isSuccess) return null;

  return <div>{formatUsername(data.first_name, data.last_name)}</div>;
};
