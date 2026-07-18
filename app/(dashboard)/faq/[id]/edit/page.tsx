"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import Alert from "@/components/ui/alert/Alert";
import { FaqForm } from "@/components/faq/faq-form";
import { useAuth } from "@/lib/auth-context";
import { apiClient } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { FaqArticle } from "@/lib/types";

export default function EditFaqPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.faq(id),
    queryFn: () => apiClient.get<{ article: FaqArticle }>(`/faq/${id}`),
  });

  if (isLoading) {
    return <Skeleton className="mx-auto h-96 max-w-2xl" />;
  }

  const article = data?.article;
  const canEdit = article && (article.authorId === user?.id || user?.role === "ADMIN");

  if (!article || !canEdit) {
    return <Alert variant="error" title="Akses ditolak" message="Kamu tidak punya akses untuk mengedit artikel ini." />;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <FaqForm article={article} />
    </div>
  );
}
