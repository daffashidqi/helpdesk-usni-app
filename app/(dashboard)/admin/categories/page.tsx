"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog/ConfirmDialog";
import { AdminOrAgentGuard } from "@/components/admin/agent-guard";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import Label from "@/components/form/Label";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { FormField } from "@/components/ui/form-field/FormField";
import { useAuth } from "@/lib/auth-context";
import { useCategories } from "@/lib/hooks/use-categories";
import { useDivisions } from "@/lib/hooks/use-divisions";
import { apiClient, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { categorySchema, type CategoryInput } from "@/lib/validations/category.schema";
import type { Category } from "@/lib/types";

const AGENT_ROLE_CODES = ["IT", "AKADEMIK", "BUSP"];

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
  const { user } = useAuth();
  const { data: categories, isLoading } = useCategories();
  const { data: divisions } = useDivisions();

  const isAdmin = user?.role === "ADMIN";
  const isAgent = !!user?.role && AGENT_ROLE_CODES.includes(user.role);
  const myDivision = divisions?.find((d) => d.code === user?.division);

  const visibleCategories = isAdmin ? categories : categories?.filter((c) => c.division?.code === user?.division);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", divisionId: "", slaHours: 24, defaultUrgency: "NORMAL" },
  });

  const divisionOptions = divisions?.map((d) => ({ value: d.id, label: d.name })) ?? [];

  const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.categories() });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      name: "",
      divisionId: isAgent ? (myDivision?.id ?? "") : "",
      slaHours: 24,
      defaultUrgency: "NORMAL",
    });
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

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/categories/${id}`),
    onSuccess: () => {
      toast.success("Kategori berhasil dihapus");
      invalidate();
      setDeleting(null);
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "Gagal menghapus kategori");
      setDeleting(null);
    },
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
            {isAdmin
              ? "Kategori menentukan divisi tujuan tiket secara otomatis dan target SLA penyelesaian."
              : `Kategori untuk divisi ${myDivision?.name ?? "Anda"}. Anda hanya bisa mengelola kategori pada divisi sendiri.`}
          </CardDescription>
        </div>
        <Button size="sm" startIcon={<Plus className="size-4" />} onClick={openCreate} disabled={isAgent && !myDivision}>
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
        ) : !visibleCategories || visibleCategories.length === 0 ? (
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
                {visibleCategories.map((category) => (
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
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEdit(category)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => setDeleting(category)}
                          className="rounded-lg p-2 text-error-500 hover:bg-gray-100 dark:hover:bg-white/5"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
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
            {isAdmin ? (
              <FormField
                control={form.control}
                name="divisionId"
                label="Division"
                render={({ field }) => (
                  <Select options={divisionOptions} placeholder="Pilih division" value={field.value} onChange={field.onChange} />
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

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Hapus kategori?"
        description={`"${deleting?.name}" akan dihapus (dinonaktifkan). Tiket yang sudah memakai kategori ini tidak terpengaruh.`}
        confirmLabel="Hapus"
        destructive
        isConfirming={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </Card>
  );
}

export default function AdminCategoriesPage() {
  return (
    <AdminOrAgentGuard>
      <CategoriesManager />
    </AdminOrAgentGuard>
  );
}
