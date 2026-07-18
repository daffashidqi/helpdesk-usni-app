"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { BellOff, CheckCheck } from "lucide-react";
import Button from "@/components/ui/button/Button";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { cn } from "@/lib/utils";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/lib/hooks/use-notifications";

export default function NotificationsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useNotifications({ page, limit: 20 });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const items = data?.items ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;

  const handleClick = (id: string, isRead: boolean, relatedTicketId: string | null) => {
    if (!isRead) markRead.mutate(id);
    if (relatedTicketId) router.push(`/tickets/${relatedTicketId}`);
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">Notifikasi</h1>
        <Button
          variant="outline"
          size="sm"
          startIcon={<CheckCheck className="size-4" />}
          onClick={() => markAllRead.mutate()}
          disabled={markAllRead.isPending || items.every((n) => n.isRead)}
        >
          Tandai Semua Dibaca
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Semua Notifikasi</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center text-gray-500 dark:text-gray-400">
              <BellOff className="size-8" />
              Belum ada notifikasi
            </div>
          ) : (
            items.map((n) => (
              <button
                key={n.id}
                onClick={() => handleClick(n.id, n.isRead, n.relatedTicketId)}
                className={cn(
                  "flex flex-col gap-1 rounded-lg px-3 py-3 text-left transition-colors hover:bg-gray-100 dark:hover:bg-white/5",
                  !n.isRead && "bg-brand-50 dark:bg-brand-500/10"
                )}
              >
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="size-1.5 shrink-0 rounded-full bg-brand-500" />}
                  <span className="text-sm font-medium text-gray-800 dark:text-white/90">{n.title}</span>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">{n.message}</span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: localeId })}
                </span>
              </button>
            ))
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Halaman {page} dari {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Sebelumnya
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Selanjutnya
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
