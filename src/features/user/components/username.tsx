import { useQuery } from "@tanstack/react-query";
import { userQueryOptions } from "../api/queries";

import { formatUsername } from "../utils/format-username";

export const Username = () => {
  const { data, isSuccess } = useQuery(userQueryOptions());

  if (!isSuccess) return null;

  return <div>{formatUsername(data.first_name, data.last_name)}</div>;
};
