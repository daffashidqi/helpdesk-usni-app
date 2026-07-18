"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { FormField } from "@/components/ui/form-field/FormField";
import { RoleBadge } from "@/components/common/RoleBadge";
import { useAuth } from "@/lib/auth-context";
import { useRoles } from "@/lib/hooks/use-roles";
import { apiClient, ApiError } from "@/lib/api-client";
import {
  updateProfilePasswordSchema,
  updateProfileSchema,
  type UpdateProfileInput,
  type UpdateProfilePasswordInput,
} from "@/lib/validations/profile.schema";

function ProfileInfoCard() {
  const { user, refreshUser } = useAuth();
  const { data: roles } = useRoles();
  const roleName = roles?.find((r) => r.code === user?.role)?.name;

  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "" },
  });

  useEffect(() => {
    if (user) {
      form.reset({ name: user.name, email: user.email });
    }
  }, [user, form]);

  const watchedEmail = form.watch("email");
  const emailChanged = watchedEmail !== user?.email;

  const mutation = useMutation({
    mutationFn: (values: UpdateProfileInput) => apiClient.patch("/profile", values),
    onSuccess: async () => {
      toast.success("Profil berhasil diperbarui");
      await refreshUser();
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal memperbarui profil"),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informasi Profil</CardTitle>
        <CardDescription>Perbarui nama dan email akun kamu.</CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {user?.role && <RoleBadge code={user.role} name={roleName} />}
            {user?.division && (
              <Badge size="sm" color="light">
                {user.division}
              </Badge>
            )}
          </div>
          <FormField control={form.control} name="name" label="Nama" render={({ field }) => <Input {...field} />} />
          <FormField
            control={form.control}
            name="email"
            label="Email"
            render={({ field }) => <Input type="email" {...field} />}
          />
          {emailChanged && (
            <Alert variant="info" title="Verifikasi ulang" message="Kamu perlu verifikasi ulang email setelah menyimpan perubahan ini." />
          )}
        </CardContent>
        <CardFooter>
          <Button size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

function ChangePasswordCard() {
  const form = useForm<UpdateProfilePasswordInput>({
    resolver: zodResolver(updateProfilePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: UpdateProfilePasswordInput) =>
      apiClient.patch("/profile/password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    onSuccess: () => {
      toast.success("Password berhasil diubah, silakan login kembali di device lain");
      form.reset({ currentPassword: "", newPassword: "", confirmPassword: "" });
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal mengubah password"),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ganti Password</CardTitle>
        <CardDescription>Mengubah password akan mengharuskan login ulang di semua device.</CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <CardContent className="flex flex-col gap-4">
          <FormField
            control={form.control}
            name="currentPassword"
            label="Password Saat Ini"
            render={({ field }) => <Input type="password" {...field} />}
          />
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
        </CardContent>
        <CardFooter>
          <Button size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Menyimpan..." : "Ubah Password"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function ProfilePage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <ProfileInfoCard />
      <ChangePasswordCard />
    </div>
  );
}
