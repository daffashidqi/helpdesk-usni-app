"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card/Card";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import Button from "@/components/ui/button/Button";
import { apiClient } from "@/lib/api-client";
import { buildQueryString, queryKeys } from "@/lib/query-keys";
import type { ListResponse, RatingListItem } from "@/lib/types";

function ScoreStars({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`size-3.5 ${i < score ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-gray-700"}`}
        />
      ))}
    </div>
  );
}

export function RatingsTable({
  title,
  description,
  showAssignee,
}: {
  title: string;
  description: string;
  showAssignee?: boolean;
}) {
  const [page, setPage] = useState(1);
  const limit = 20;
  const params = { page, limit };

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.ratings(params),
    queryFn: () => apiClient.get<ListResponse<RatingListItem>>(`/ratings${buildQueryString(params)}`),
  });

  const items = data?.items ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">Belum ada rating.</div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Tiket
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Pelapor
                  </TableCell>
                  {showAssignee && (
                    <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                      Diselesaikan oleh
                    </TableCell>
                  )}
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Skor
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Feedback
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Tanggal
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {items.map((rating) => (
                  <TableRow key={rating.id}>
                    <TableCell className="px-4 py-3">
                      <Link
                        href={`/tickets/${rating.ticket.id}`}
                        className="text-sm font-medium text-brand-500 hover:underline"
                      >
                        {rating.ticket.ticketNumber}
                      </Link>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{rating.ticket.title}</p>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                      {rating.ticket.createdBy.name}
                    </TableCell>
                    {showAssignee && (
                      <TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                        {rating.ticket.assignedTo?.name ?? "-"}
                      </TableCell>
                    )}
                    <TableCell className="px-4 py-3">
                      <ScoreStars score={rating.score} />
                    </TableCell>
                    <TableCell className="px-4 py-3 max-w-xs text-sm text-gray-700 dark:text-gray-300">
                      {rating.feedback ? (
                        <span className="italic">&ldquo;{rating.feedback}&rdquo;</span>
                      ) : (
                        <span className="text-gray-400 dark:text-gray-500">-</span>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(rating.createdAt), "d MMM yyyy, HH:mm", { locale: localeId })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Halaman {page} dari {totalPages}
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Sebelumnya
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Selanjutnya
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
