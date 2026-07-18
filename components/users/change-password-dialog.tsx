"use client";

import { useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import { FormField } from "@/components/ui/form-field/FormField";
import { apiClient, ApiError } from "@/lib/api-client";
import type { AppUser } from "@/lib/types";

const changePasswordSchema = z
  .object({
    newPassword: z.string().min(8, "Password baru minimal 8 karakter"),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export function ChangePasswordDialog({
  open,
  onOpenChange,
  user,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AppUser | null;
}) {
  const queryClient = useQueryClient();

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (open) form.reset({ newPassword: "", confirmPassword: "" });
  }, [open, form]);

  const mutation = useMutation({
    mutationFn: (values: ChangePasswordInput) =>
      apiClient.patch(`/users/${user!.id}/password`, { newPassword: values.newPassword }),
    onSuccess: () => {
      toast.success(`Password "${user?.name}" berhasil diubah`);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onOpenChange(false);
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal mengubah password"),
  });

  if (!user) return null;

  return (
    <Modal isOpen={open} onClose={() => onOpenChange(false)} className="max-w-md m-4">
      <div className="p-6">
        <h4 className="mb-1 text-lg font-semibold text-gray-800 dark:text-white/90">Ganti Password</h4>
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Atur password baru untuk <span className="font-medium text-gray-700 dark:text-gray-300">{user.name}</span>.
        </p>
        <form
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
          className="flex flex-col gap-4"
        >
          <FormField
            control={form.control}
            name="newPassword"
            label="Password Baru"
            render={({ field }) => <Input type="password" {...field} />}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            label="Konfirmasi Password Baru"
            render={({ field }) => <Input type="password" {...field} />}
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button disabled={mutation.isPending}>{mutation.isPending ? "Menyimpan..." : "Simpan"}</Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
