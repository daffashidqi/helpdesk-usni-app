import { useQuery } from "@tanstack/react-query";
import { apiClient, API_URL } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { SystemSettings } from "@/lib/types";

export function useSystemSettings() {
  return useQuery({
    queryKey: queryKeys.settings,
    queryFn: () => apiClient.get<SystemSettings>("/settings", { skipAuth: true }),
    staleTime: 5 * 60 * 1000,
  });
}

export function logoUrl(logoPath: string | null | undefined) {
  return logoPath ? `${API_URL}/uploads/${logoPath}` : null;
}
