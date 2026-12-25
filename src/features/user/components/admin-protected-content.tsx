import { useQuery } from "@tanstack/react-query";
import { userQueryOptions } from "../api/queries";

interface Props {
  children: React.ReactNode;
}

export const AdminProtectedContent = ({ children }: Props) => {
  const { data } = useQuery(userQueryOptions());

  if (data?.is_admin) {
    return <>{children}</>;
  }

  return null;
};
