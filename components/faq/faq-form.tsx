"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Select from "@/components/form/Select";
import Label from "@/components/form/Label";
import SwitchInput from "@/components/form/switch/Switch";
import Alert from "@/components/ui/alert/Alert";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { FormField } from "@/components/ui/form-field/FormField";
import { useAuth } from "@/lib/auth-context";
import { useDivisions } from "@/lib/hooks/use-divisions";
import { apiClient, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { faqSchema, type FaqInput } from "@/lib/validations/faq.schema";
import type { FaqArticle, FaqListResponse } from "@/lib/types";

const GENERAL_VALUE = "GENERAL";

export function FaqForm({ article }: { article?: FaqArticle }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: divisions } = useDivisions();
  const isAdmin = user?.role === "ADMIN";
  const myDivision = divisions?.find((d) => d.code === user?.division);

  const { data: faqList } = useQuery({
    queryKey: queryKeys.faqs({ limit: 1 }),
    queryFn: () => apiClient.get<FaqListResponse>("/faq?limit=1"),
  });
  const homepageCount = faqList?.homepageCount ?? 0;
  const maxHomepageFaq = faqList?.maxHomepageFaq ?? 5;
  const homepageQuotaFull = homepageCount >= maxHomepageFaq && !article?.showOnHomepage;

  const form = useForm<FaqInput>({
    resolver: zodResolver(faqSchema),
    defaultValues: {
      title: article?.title ?? "",
      content: article?.content ?? "",
      divisionId: article?.divisionId ?? (isAdmin ? null : (myDivision?.id ?? null)),
      isPublished: article?.isPublished ?? true,
      showOnHomepage: article?.showOnHomepage ?? false,
    },
  });

  const divisionOptions = [
    { value: GENERAL_VALUE, label: "General (semua divisi)" },
    ...(divisions?.map((d) => ({ value: d.id, label: d.name })) ?? []),
  ];

  const mutation = useMutation({
    mutationFn: (values: FaqInput) => {
      const payload = { ...values, divisionId: values.divisionId || null };
      return article
        ? apiClient.patch<{ article: FaqArticle }>(`/faq/${article.id}`, payload)
        : apiClient.post<{ article: FaqArticle }>("/faq", payload);
    },
    onSuccess: (data) => {
      toast.success(article ? "Artikel berhasil diperbarui" : "Artikel berhasil dibuat");
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      router.push(`/faq/${data.article.id}`);
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : "Gagal menyimpan artikel"),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{article ? "Edit Artikel" : "Buat Artikel FAQ"}</CardTitle>
      </CardHeader>
      <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <CardContent className="flex flex-col gap-4">
          <FormField
            control={form.control}
            name="title"
            label="Judul"
            render={({ field }) => <Input placeholder="Judul artikel" {...field} />}
          />
          {isAdmin ? (
            <FormField
              control={form.control}
              name="divisionId"
              label="Division"
              render={({ field }) => (
                <Select
                  options={divisionOptions}
                  placeholder="Pilih division"
                  value={field.value ?? GENERAL_VALUE}
                  onChange={(v) => field.onChange(v === GENERAL_VALUE ? null : v)}
                />
              )}
            />
          ) : (
            <div>
              <Label>Division</Label>
              <Input value={myDivision?.name ?? "-"} disabled />
            </div>
          )}
          <FormField
            control={form.control}
            name="content"
            label="Konten (markdown didukung)"
            render={({ field }) => (
              <TextArea rows={10} placeholder="Tulis konten artikel..." value={field.value} onChange={field.onChange} />
            )}
          />
          <FormField
            control={form.control}
            name="isPublished"
            render={({ field }) => (
              <div className="flex flex-row items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">Publikasikan</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Artikel draft hanya terlihat oleh agen/admin, bukan pelapor.
                  </p>
                </div>
                <SwitchInput label="" checked={field.value} onChange={field.onChange} />
              </div>
            )}
          />
          {homepageQuotaFull && (
            <Alert
              variant="warning"
              title="Kuota homepage penuh"
              message={`Sudah ada ${homepageCount}/${maxHomepageFaq} artikel yang tampil di homepage. Nonaktifkan salah satu dulu di halaman Kelola FAQ sebelum menambah yang baru.`}
            />
          )}
          <FormField
            control={form.control}
            name="showOnHomepage"
            render={({ field }) => (
              <div className="flex flex-row items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">Tampilkan di Homepage</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Maksimal {maxHomepageFaq} artikel bisa tampil di homepage publik sekaligus ({homepageCount}/{maxHomepageFaq} aktif).
                  </p>
                </div>
                <SwitchInput
                  label=""
                  checked={field.value}
                  disabled={homepageQuotaFull}
                  onChange={field.onChange}
                />
              </div>
            )}
          />
        </CardContent>
        <CardFooter>
          <Button size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Menyimpan..." : "Simpan"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
