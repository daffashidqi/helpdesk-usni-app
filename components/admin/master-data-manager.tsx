"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog/ConfirmDialog";
import { FormField } from "@/components/ui/form-field/FormField";
import { apiClient, ApiError } from "@/lib/api-client";
import { roleSchema } from "@/lib/validations/role.schema";

interface MasterItem {
  id: string;
  code: string;
  name: string;
  isSystem: boolean;
}

interface MasterDataManagerProps {
  title: string;
  description: string;
  entityLabel: string;
  endpoint: string;
  queryKey: readonly unknown[];
  listField: string;
  addButtonLabel: string;
}

export function MasterDataManager({
  title,
  description,
  entityLabel,
  endpoint,
  queryKey,
  listField,
  addButtonLabel,
}: MasterDataManagerProps) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => apiClient.get<Record<string, MasterItem[]>>(endpoint),
    select: (d) => d[listField] as MasterItem[],
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MasterItem | null>(null);
  const [deleting, setDeleting] = useState<MasterItem | null>(null);

  const form = useForm({
    resolver: zodResolver(roleSchema),
    defaultValues: { code: "", name: "" },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const openCreate = () => {
    setEditing(null);
    form.reset({ code: "", name: "" });
    setDialogOpen(true);
  };

  const openEdit = (item: MasterItem) => {
    setEditing(item);
    form.reset({ code: item.code, name: item.name });
    setDialogOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: (values: { code: string; name: string }) => apiClient.post(endpoint, values),
    onSuccess: () => {
      toast.success(`${entityLabel} berhasil ditambahkan`);
      invalidate();
      setDialogOpen(false);
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : `Gagal menambahkan ${entityLabel.toLowerCase()}`),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Partial<{ code: string; name: string }> }) =>
      apiClient.patch(`${endpoint}/${id}`, values),
    onSuccess: () => {
      toast.success(`${entityLabel} berhasil diperbarui`);
      invalidate();
      setDialogOpen(false);
    },
    onError: (error) =>
      toast.error(error instanceof ApiError ? error.message : `Gagal memperbarui ${entityLabel.toLowerCase()}`),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`${endpoint}/${id}`),
    onSuccess: () => {
      toast.success(`${entityLabel} berhasil dihapus`);
      invalidate();
      setDeleting(null);
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : `Gagal menghapus ${entityLabel.toLowerCase()}`);
      setDeleting(null);
    },
  });

  const onSubmit = (values: { code: string; name: string }) => {
    if (editing) {
      const payload = editing.isSystem ? { name: values.name } : values;
      updateMutation.mutate({ id: editing.id, values: payload });
    } else {
      createMutation.mutate(values);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <Button size="sm" startIcon={<Plus className="size-4" />} onClick={openCreate}>
          {addButtonLabel}
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : !data || data.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Belum ada data {entityLabel.toLowerCase()}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Kode
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Nama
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
                {data.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="px-4 py-3 font-mono text-sm text-gray-700 dark:text-gray-300">
                      {item.code}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{item.name}</TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge size="sm" color={item.isSystem ? "light" : "primary"}>
                        {item.isSystem ? "Bawaan" : "Kustom"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-end">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEdit(item)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                        >
                          <Pencil className="size-4" />
                        </button>
                        {!item.isSystem && (
                          <button
                            onClick={() => setDeleting(item)}
                            className="rounded-lg p-2 text-error-500 hover:bg-error-50 dark:hover:bg-error-500/10"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        )}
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
            {editing ? `Edit ${entityLabel}` : addButtonLabel}
          </h4>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="code"
              label="Kode"
              hint={editing?.isSystem ? `${entityLabel} bawaan sistem, kode tidak bisa diubah` : undefined}
              render={({ field }) => (
                <Input placeholder="CONTOH_KODE" {...field} disabled={!!editing?.isSystem} />
              )}
            />
            <FormField
              control={form.control}
              name="name"
              label="Nama"
              render={({ field }) => <Input placeholder="Nama lengkap" {...field} />}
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
        title={`Hapus ${entityLabel}?`}
        description={`Tindakan ini akan menghapus "${deleting?.name}" secara permanen. Data yang masih dipakai tidak bisa dihapus.`}
        confirmLabel="Hapus"
        destructive
        isConfirming={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </Card>
  );
}
