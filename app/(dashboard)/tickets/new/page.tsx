"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText, Paperclip, Search, UploadCloud, X } from "lucide-react";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Select from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { FormField } from "@/components/ui/form-field/FormField";
import { useCategories } from "@/lib/hooks/use-categories";
import { apiClient, ApiError } from "@/lib/api-client";
import {
  createTicketSchema,
  MAX_ATTACHMENT_SIZE_MB,
  type CreateTicketInput,
} from "@/lib/validations/ticket.schema";
import type { FaqArticle, ListResponse, Ticket } from "@/lib/types";

const URGENCY_LABEL: Record<string, string> = {
  LOW: "Low",
  NORMAL: "Normal",
  HIGH: "High",
  CRITICAL: "Critical",
};

const URGENCY_BADGE_COLOR: Record<string, "light" | "info" | "warning" | "error"> = {
  LOW: "light",
  NORMAL: "info",
  HIGH: "warning",
  CRITICAL: "error",
};

function FaqDeflectionSearch() {
  const [query, setQuery] = useState("");

  const { data, isFetching } = useQuery({
    queryKey: ["faq-deflection", query],
    queryFn: () =>
      apiClient.get<ListResponse<FaqArticle>>(`/faq?search=${encodeURIComponent(query)}&limit=4`),
    enabled: query.trim().length >= 3,
  });

  const results = data?.items ?? [];

  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle className="text-base">Cari solusi di FAQ dulu</CardTitle>
        <CardDescription>Mungkin masalah kamu sudah pernah dibahas, coba cari dulu sebelum buat tiket baru.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
          <Input
            className="pl-10"
            placeholder="Ketik kata kunci masalah kamu..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {isFetching && <p className="text-sm text-gray-500 dark:text-gray-400">Mencari...</p>}
        {results.length > 0 && (
          <div className="flex flex-col gap-2">
            {results.map((article) => (
              <Link
                key={article.id}
                href={`/faq/${article.id}`}
                target="_blank"
                className="flex items-start gap-2 rounded-lg border border-gray-200 bg-white p-3 text-sm hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.02] dark:hover:bg-white/5"
              >
                <FileText className="mt-0.5 size-4 shrink-0 text-brand-500" />
                <div>
                  <p className="font-medium text-gray-800 dark:text-white/90">{article.title}</p>
                  <p className="line-clamp-1 text-gray-500 dark:text-gray-400">{article.content}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function NewTicketPage() {
  const router = useRouter();
  const { data: categories } = useCategories();
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const form = useForm<CreateTicketInput>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: { title: "", description: "", categoryId: "", urgency: "NORMAL" },
  });

  const watchedCategoryId = form.watch("categoryId");
  const selectedCategory = useMemo(
    () => categories?.find((c) => c.id === watchedCategoryId),
    [categories, watchedCategoryId]
  );

  useEffect(() => {
    if (selectedCategory) {
      form.setValue("urgency", selectedCategory.defaultUrgency);
    }
  }, [selectedCategory, form]);

  const categoryOptions = useMemo(
    () => categories?.filter((c) => c.isActive).map((c) => ({ value: c.id, label: c.name })) ?? [],
    [categories]
  );

  const addFiles = useCallback((newFiles: FileList | null) => {
    if (!newFiles) return;
    const accepted: File[] = [];
    Array.from(newFiles).forEach((file) => {
      if (file.size > MAX_ATTACHMENT_SIZE_MB * 1024 * 1024) {
        toast.error(`${file.name} melebihi ${MAX_ATTACHMENT_SIZE_MB}MB, tidak diupload`);
        return;
      }
      accepted.push(file);
    });
    setFiles((prev) => [...prev, ...accepted]);
  }, []);

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const mutation = useMutation({
    mutationFn: async (values: CreateTicketInput) => {
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("description", values.description);
      formData.append("categoryId", values.categoryId);
      formData.append("urgency", values.urgency);
      files.forEach((file) => formData.append("attachments", file));
      return apiClient.post<{ ticket: Ticket }>("/tickets", formData, { isFormData: true });
    },
    onSuccess: (data) => {
      toast.success("Tiket berhasil dibuat");
      router.push(`/tickets/${data.ticket.id}`);
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal membuat tiket"),
  });

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">Buat Tiket Baru</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Jelaskan masalah kamu, tim terkait akan segera menangani.
        </p>
      </div>

      <FaqDeflectionSearch />

      <Card>
        <CardHeader>
          <CardTitle>Detail Tiket</CardTitle>
        </CardHeader>
        <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <CardContent className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="title"
              label="Judul"
              render={({ field }) => <Input placeholder="Ringkasan singkat masalah" {...field} />}
            />

            <FormField
              control={form.control}
              name="categoryId"
              label="Kategori"
              render={({ field }) => (
                <>
                  <Select
                    options={categoryOptions}
                    placeholder="Pilih kategori"
                    value={field.value}
                    onChange={field.onChange}
                  />
                  {selectedCategory && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-gray-500 dark:text-gray-400">
                      <Badge size="sm" color="light">
                        {selectedCategory.division?.name}
                      </Badge>
                      <span>Target SLA: {selectedCategory.slaHours} jam</span>
                      <span className="flex items-center gap-1">
                        Urgency (otomatis):
                        <Badge size="sm" color={URGENCY_BADGE_COLOR[selectedCategory.defaultUrgency] ?? "light"}>
                          {URGENCY_LABEL[selectedCategory.defaultUrgency] ?? selectedCategory.defaultUrgency}
                        </Badge>
                      </span>
                    </div>
                  )}
                </>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              label="Deskripsi"
              render={({ field }) => (
                <TextArea rows={5} placeholder="Jelaskan masalah secara detail..." value={field.value} onChange={field.onChange} />
              )}
            />

            <div className="flex flex-col gap-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Lampiran (opsional)
              </label>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  addFiles(e.dataTransfer.files);
                }}
                className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center text-sm transition-colors ${
                  isDragging
                    ? "border-brand-500 bg-gray-100 dark:bg-gray-800"
                    : "border-gray-300 bg-gray-50 text-gray-500 hover:border-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:border-brand-500"
                }`}
              >
                <UploadCloud className="size-6" />
                Drag & drop file di sini atau klik untuk pilih
                <span className="text-xs">JPG, PNG, PDF, DOCX — maks {MAX_ATTACHMENT_SIZE_MB}MB per file</span>
                <input
                  type="file"
                  multiple
                  className="hidden"
                  accept=".jpg,.jpeg,.png,.pdf,.docx"
                  onChange={(e) => addFiles(e.target.files)}
                />
              </label>
              {files.length > 0 && (
                <div className="flex flex-col gap-1">
                  {files.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm dark:border-gray-800"
                    >
                      <span className="flex items-center gap-2 truncate text-gray-700 dark:text-gray-300">
                        <Paperclip className="size-3.5 shrink-0" />
                        {file.name}
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </span>
                      <button type="button" onClick={() => removeFile(index)}>
                        <X className="size-4 text-gray-400 hover:text-error-500" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button size="sm" disabled={mutation.isPending}>
              {mutation.isPending ? "Mengirim..." : "Buat Tiket"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
