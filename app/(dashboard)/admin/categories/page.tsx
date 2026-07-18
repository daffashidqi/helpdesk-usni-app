"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Plus } from "lucide-react";
import { AdminGuard } from "@/components/admin/admin-guard";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { FormField } from "@/components/ui/form-field/FormField";
import { useCategories } from "@/lib/hooks/use-categories";
import { useDivisions } from "@/lib/hooks/use-divisions";
import { apiClient, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { categorySchema, type CategoryInput } from "@/lib/validations/category.schema";
import type { Category } from "@/lib/types";

const URGENCY_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "NORMAL", label: "Normal" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const URGENCY_BADGE_COLOR: Record<string, "light" | "info" | "warning" | "error"> = {
  LOW: "light",
  NORMAL: "info",
  HIGH: "warning",
  CRITICAL: "error",
};

function CategoriesManager() {
  const queryClient = useQueryClient();
  const { data: categories, isLoading } = useCategories();
  const { data: divisions } = useDivisions();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", divisionId: "", slaHours: 24, defaultUrgency: "NORMAL" },
  });

  const divisionOptions = divisions?.map((d) => ({ value: d.id, label: d.name })) ?? [];

  const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.categories() });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: "", divisionId: "", slaHours: 24, defaultUrgency: "NORMAL" });
    setDialogOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    form.reset({
      name: category.name,
      divisionId: category.divisionId,
      slaHours: category.slaHours,
      defaultUrgency: category.defaultUrgency,
    });
    setDialogOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: (values: CategoryInput) => apiClient.post("/categories", values),
    onSuccess: () => {
      toast.success("Kategori berhasil ditambahkan");
      invalidate();
      setDialogOpen(false);
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal menambahkan kategori"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Partial<CategoryInput> & { isActive?: boolean } }) =>
      apiClient.patch(`/categories/${id}`, values),
    onSuccess: () => {
      toast.success("Kategori berhasil diperbarui");
      invalidate();
      setDialogOpen(false);
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal memperbarui kategori"),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiClient.patch(`/categories/${id}`, { isActive }),
    onSuccess: () => {
      toast.success("Status kategori diperbarui");
      invalidate();
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal memperbarui status"),
  });

  const onSubmit = (values: CategoryInput) => {
    if (editing) {
      updateMutation.mutate({ id: editing.id, values });
    } else {
      createMutation.mutate(values);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Kelola Kategori Tiket</CardTitle>
          <CardDescription>
            Kategori menentukan divisi tujuan tiket secara otomatis dan target SLA penyelesaian.
          </CardDescription>
        </div>
        <Button size="sm" startIcon={<Plus className="size-4" />} onClick={openCreate}>
          Tambah Kategori
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : !categories || categories.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">Belum ada kategori.</div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Nama Kategori
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Division
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    SLA
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Urgency Default
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Status
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-end text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Aksi
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{category.name}</TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge size="sm" color="light">
                        {category.division?.name}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{category.slaHours} jam</TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge size="sm" color={URGENCY_BADGE_COLOR[category.defaultUrgency] ?? "light"}>
                        {category.defaultUrgency}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <button
                        onClick={() =>
                          toggleActiveMutation.mutate({ id: category.id, isActive: !category.isActive })
                        }
                      >
                        <Badge size="sm" color={category.isActive ? "success" : "light"}>
                          {category.isActive ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </button>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-end">
                      <button
                        onClick={() => openEdit(category)}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                      >
                        <Pencil className="size-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <Modal isOpen={dialogOpen} onClose={() => setDialogOpen(false)} className="max-w-md m-4">
        <div className="p-6">
          <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
            {editing ? "Edit Kategori" : "Tambah Kategori"}
          </h4>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              label="Nama Kategori"
              render={({ field }) => <Input placeholder="Printer Rusak" {...field} />}
            />
            <FormField
              control={form.control}
              name="divisionId"
              label="Division"
              render={({ field }) => (
                <Select options={divisionOptions} placeholder="Pilih division" value={field.value} onChange={field.onChange} />
              )}
            />
            <FormField
              control={form.control}
              name="slaHours"
              label="SLA (jam)"
              hint="Contoh: 24 untuk target selesai 1 hari"
              render={({ field }) => (
                <Input
                  type="number"
                  min={1}
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
                />
              )}
            />
            <FormField
              control={form.control}
              name="defaultUrgency"
              label="Urgency Default"
              hint="Urgency ini otomatis dipakai saat pelapor membuat tiket dengan kategori ini"
              render={({ field }) => (
                <Select options={URGENCY_OPTIONS} value={field.value} onChange={field.onChange} />
              )}
            />
            <div className="flex justify-end">
              <Button size="sm" disabled={isSaving}>
                {isSaving ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </Card>
  );
}

export default function AdminCategoriesPage() {
  return (
    <AdminGuard>
      <CategoriesManager />
    </AdminGuard>
  );
}
