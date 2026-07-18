"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import { Modal } from "@/components/ui/modal";
import { FormField } from "@/components/ui/form-field/FormField";
import { useRoles } from "@/lib/hooks/use-roles";
import { useDivisions } from "@/lib/hooks/use-divisions";
import { apiClient, ApiError } from "@/lib/api-client";
import { createUserSchema, type CreateUserInput } from "@/lib/validations/user.schema";
import { AGENT_ROLE_CODES } from "@/lib/types";
import type { AppUser } from "@/lib/types";

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: AppUser | null;
}

export function UserFormDialog({ open, onOpenChange, editing }: UserFormDialogProps) {
  const queryClient = useQueryClient();
  const { data: roles } = useRoles();
  const { data: divisions } = useDivisions();

  const form = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { name: "", email: "", roleId: "", divisionId: "", password: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset(
        editing
          ? {
              name: editing.name,
              email: editing.email,
              roleId: editing.role.id,
              divisionId: editing.division?.id ?? "",
              password: "",
            }
          : { name: "", email: "", roleId: "", divisionId: "", password: "" }
      );
    }
  }, [open, editing, form]);

  const watchedRoleId = form.watch("roleId");
  const selectedRoleCode = roles?.find((r) => r.id === watchedRoleId)?.code;
  const needsDivision = selectedRoleCode ? AGENT_ROLE_CODES.includes(selectedRoleCode) : false;

  const roleOptions = roles?.map((r) => ({ value: r.id, label: r.name })) ?? [];
  const divisionOptions = divisions?.map((d) => ({ value: d.id, label: d.name })) ?? [];

  const createMutation = useMutation({
    mutationFn: (values: CreateUserInput) =>
      apiClient.post("/users", {
        name: values.name,
        email: values.email,
        roleId: values.roleId,
        divisionId: values.divisionId || undefined,
        password: values.password || undefined,
      }),
    onSuccess: () => {
      toast.success("User berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onOpenChange(false);
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal menambahkan user"),
  });

  const updateMutation = useMutation({
    mutationFn: (values: CreateUserInput) =>
      apiClient.patch(`/users/${editing?.id}`, {
        name: values.name,
        email: values.email,
        roleId: values.roleId,
        divisionId: values.divisionId || null,
      }),
    onSuccess: () => {
      toast.success("User berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onOpenChange(false);
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal memperbarui user"),
  });

  const onSubmit = (values: CreateUserInput) => {
    if (needsDivision && !values.divisionId) {
      form.setError("divisionId", { message: "Division wajib dipilih untuk role ini" });
      return;
    }
    if (editing) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal isOpen={open} onClose={() => onOpenChange(false)} className="max-w-md m-4">
      <div className="p-6">
        <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
          {editing ? "Edit User" : "Tambah User"}
        </h4>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FormField
            control={form.control}
            name="name"
            label="Nama"
            render={({ field }) => <Input placeholder="Nama lengkap" {...field} />}
          />
          <FormField
            control={form.control}
            name="email"
            label="Email"
            render={({ field }) => <Input type="email" placeholder="nama@usni.ac.id" {...field} />}
          />
          <FormField
            control={form.control}
            name="roleId"
            label="Role"
            render={({ field }) => (
              <Select options={roleOptions} placeholder="Pilih role" value={field.value} onChange={field.onChange} />
            )}
          />
          {needsDivision && (
            <FormField
              control={form.control}
              name="divisionId"
              label="Division"
              render={({ field }) => (
                <Select
                  options={divisionOptions}
                  placeholder="Pilih division"
                  value={field.value ?? ""}
                  onChange={field.onChange}
                />
              )}
            />
          )}
          {!editing && (
            <FormField
              control={form.control}
              name="password"
              label="Password (opsional)"
              hint="Kosongkan agar sistem mengirim email set-password ke user."
              render={({ field }) => <Input type="password" {...field} />}
            />
          )}
          <div className="flex justify-end">
            <Button size="sm" disabled={isSaving}>
              {isSaving ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
