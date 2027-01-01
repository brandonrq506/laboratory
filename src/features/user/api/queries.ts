import { ME_ENDPOINT } from "@/libs/axios";
import { getUser } from "./axios/get-user";
import { queryOptions } from "@tanstack/react-query";

export const userQueryOptions = () => {
  return queryOptions({
    queryKey: [ME_ENDPOINT],
    queryFn: getUser,
    staleTime: Infinity,
  });
};
