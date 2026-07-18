import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { buildQueryString } from "@/lib/query-keys";
import type { AppNotification, ListResponse } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";

type NotificationsResponse = ListResponse<AppNotification>;

interface UseNotificationsParams {
  page?: number;
  limit?: number;
  isRead?: boolean;
  enablePolling?: boolean;
}

export function useNotifications(params: UseNotificationsParams = {}) {
  const { isAuthenticated } = useAuth();
  const { enablePolling = true, ...query } = params;

  return useQuery({
    queryKey: queryKeys.notifications(query),
    queryFn: () =>
      apiClient.get<NotificationsResponse>(`/notifications${buildQueryString(query)}`),
    enabled: isAuthenticated,
    refetchInterval: enablePolling ? 30 * 1000 : false,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.patch(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.patch("/notifications/read-all"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
