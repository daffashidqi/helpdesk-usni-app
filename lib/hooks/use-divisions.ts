import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { Division } from "@/lib/types";

export function useDivisions() {
  return useQuery({
    queryKey: queryKeys.divisions,
    queryFn: () => apiClient.get<{ divisions: Division[] }>("/divisions"),
    select: (data) => data.divisions,
    staleTime: 5 * 60 * 1000,
  });
}
