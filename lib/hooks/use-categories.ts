import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { Category } from "@/lib/types";

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories(),
    queryFn: () => apiClient.get<{ categories: Category[] }>("/categories"),
    select: (data) => data.categories,
    staleTime: 5 * 60 * 1000,
  });
}
