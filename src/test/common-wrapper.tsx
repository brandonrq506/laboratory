import { QueryClientProvider } from "@tanstack/react-query";
import { createTestQueryClient } from "./utils/query-client";
import { useState } from "react";

type Props = { children: React.ReactNode };

export const CommonProviders = ({ children }: Props) => {
  const [queryClient] = useState(createTestQueryClient);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
