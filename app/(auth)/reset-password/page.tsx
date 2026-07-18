"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ErrorIcon } from "@/icons";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { FormField } from "@/components/ui/form-field/FormField";
import { apiClient, ApiError } from "@/lib/api-client";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validations/auth.schema";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rootError, setRootError] = useState("");

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  if (!token) {
    return (
      <div className="flex flex-col flex-1 lg:w-1/2 w-full">
        <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto text-center">
          <ErrorIcon className="mx-auto mb-4 size-10 fill-error-500" />
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90">Tautan tidak valid</h1>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Token reset password tidak ditemukan pada tautan ini.
          </p>
          <Link href="/forgot-password">
            <Button className="w-full">Minta tautan baru</Button>
          </Link>
        </div>
      </div>
    );
  }

  const onSubmit = async (values: ResetPasswordInput) => {
    setIsSubmitting(true);
    setRootError("");
    try {
      await apiClient.post(
        "/auth/reset-password",
        { token, newPassword: values.newPassword },
        { skipAuth: true }
      );
      toast.success("Password berhasil direset, silakan login kembali");
      router.push("/login");
    } catch (error) {
      setRootError(error instanceof ApiError ? error.message : "Gagal reset password, tautan mungkin kedaluwarsa");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div className="mb-5 sm:mb-8">
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
            Buat Password Baru
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Masukkan password baru untuk akun kamu</p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-5">
            {rootError && <p className="text-sm text-error-500">{rootError}</p>}
            <FormField
              control={form.control}
              name="newPassword"
              label="Password Baru"
              render={({ field }) => <Input type="password" {...field} />}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              label="Konfirmasi Password"
              render={({ field }) => <Input type="password" {...field} />}
            />
            <Button className="w-full" size="sm" disabled={isSubmitting}>
              {isSubmitting ? "Memproses..." : "Reset Password"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
