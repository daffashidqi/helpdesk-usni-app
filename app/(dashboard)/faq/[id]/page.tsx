"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Eye, Pencil, Trash2 } from "lucide-react";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card/Card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog/ConfirmDialog";
import { useAuth } from "@/lib/auth-context";
import { apiClient, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { FaqArticle } from "@/lib/types";

export default function FaqDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.faq(id),
    queryFn: () => apiClient.get<{ article: FaqArticle }>(`/faq/${id}`),
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiClient.delete(`/faq/${id}`),
    onSuccess: () => {
      toast.success("Artikel berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      router.push("/faq");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal menghapus artikel"),
  });

  if (isLoading) {
    return <Skeleton className="mx-auto h-96 max-w-3xl" />;
  }

  const article = data?.article;
  if (!article) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Artikel tidak ditemukan.</p>;
  }

  const canManage = article.authorId === user?.id || user?.role === "ADMIN";

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/faq" className="hover:underline">
          FAQ
        </Link>
        <span>/</span>
        <span>{article.title}</span>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge size="sm" color="light">
                {article.division?.name ?? "General"}
              </Badge>
              {!article.isPublished && (
                <Badge size="sm" color="warning">
                  Draft
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">{article.title}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Oleh {article.author?.name} ·{" "}
              {format(new Date(article.createdAt), "d MMM yyyy", { locale: localeId })} ·{" "}
              <span className="inline-flex items-center gap-1">
                <Eye className="size-3.5" /> {article.viewCount} views
              </span>
            </p>
          </div>
          {canManage && (
            <div className="flex gap-2">
              <Link href={`/faq/${article.id}/edit`}>
                <Button variant="outline" size="sm" startIcon={<Pencil className="size-4" />}>
                  Edit
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                className="!text-error-500"
                startIcon={<Trash2 className="size-4" />}
                onClick={() => setDeleteOpen(true)}
              >
                Hapus
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-300">
            {article.content}
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Hapus artikel ini?"
        description="Tindakan ini tidak bisa dibatalkan."
        confirmLabel="Hapus"
        destructive
        isConfirming={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
