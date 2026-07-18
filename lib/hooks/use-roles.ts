import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { Role } from "@/lib/types";

export function useRoles() {
  return useQuery({
    queryKey: queryKeys.roles,
    queryFn: () => apiClient.get<{ roles: Role[] }>("/roles"),
    select: (data) => data.roles,
    staleTime: 5 * 60 * 1000,
  });
}
