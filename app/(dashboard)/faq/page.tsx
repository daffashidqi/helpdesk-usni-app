"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Eye, Search } from "lucide-react";
import { PlusIcon } from "@/icons";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import Badge from "@/components/ui/badge/Badge";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Card, CardContent } from "@/components/ui/card/Card";
import LinkButton from "@/components/ui/button/LinkButton";
import { useAuth } from "@/lib/auth-context";
import { useDivisions } from "@/lib/hooks/use-divisions";
import { apiClient } from "@/lib/api-client";
import { buildQueryString, queryKeys } from "@/lib/query-keys";
import type { FaqListResponse } from "@/lib/types";

const AGENT_OR_ADMIN = ["ADMIN", "IT", "AKADEMIK", "BUSP"];

export default function FaqPage() {
  const { user } = useAuth();
  const { data: divisions } = useDivisions();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [divisionId, setDivisionId] = useState("all");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const params = {
    search: debouncedSearch || undefined,
    divisionId: divisionId !== "all" ? divisionId : undefined,
    limit: 30,
  };

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.faqs(params),
    queryFn: () => apiClient.get<FaqListResponse>(`/faq${buildQueryString(params)}`),
  });

  const canCreate = user?.role ? AGENT_OR_ADMIN.includes(user.role) : false;
  const articles = data?.items ?? [];
  const homepageCount = data?.homepageCount ?? 0;
  const maxHomepageFaq = data?.maxHomepageFaq ?? 5;
  const divisionOptions = [
    { value: "all", label: "Semua Division" },
    ...(divisions?.map((d) => ({ value: d.id, label: d.name })) ?? []),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">Knowledge Base / FAQ</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Cari solusi sebelum membuat tiket baru.</p>
        </div>
        {canCreate && (
          <LinkButton href="/faq/new" size="sm" startIcon={<PlusIcon />}>
            Buat Artikel
          </LinkButton>
        )}
      </div>

      {canCreate && (
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-600 dark:border-gray-800 dark:bg-white/[0.02] dark:text-gray-300">
          <Badge size="sm" color={homepageCount >= maxHomepageFaq ? "warning" : "info"}>
            {homepageCount}/{maxHomepageFaq}
          </Badge>
          artikel tampil di homepage publik
          {homepageCount >= maxHomepageFaq && " — kuota penuh, nonaktifkan salah satu untuk menambah yang baru."}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Cari artikel FAQ..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:w-48">
          <Select options={divisionOptions} value={divisionId} onChange={setDivisionId} />
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-gray-300 py-16 text-center dark:border-gray-700">
          <p className="font-medium text-gray-800 dark:text-white/90">Belum ada artikel FAQ</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Coba kata kunci lain atau buat tiket baru.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link key={article.id} href={`/faq/${article.id}`}>
              <Card className="h-full transition-colors hover:border-brand-300 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                <CardContent className="flex h-full flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge size="sm" color="light">
                      {article.division?.name ?? "General"}
                    </Badge>
                    <div className="flex gap-1">
                      {article.showOnHomepage && (
                        <Badge size="sm" color="success">
                          Homepage
                        </Badge>
                      )}
                      {!article.isPublished && (
                        <Badge size="sm" color="warning">
                          Draft
                        </Badge>
                      )}
                    </div>
                  </div>
                  <h3 className="font-medium leading-snug text-gray-800 dark:text-white/90">{article.title}</h3>
                  <p className="line-clamp-2 flex-1 text-sm text-gray-500 dark:text-gray-400">{article.content}</p>
                  <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                    <Eye className="size-3.5" />
                    {article.viewCount} views
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
