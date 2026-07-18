"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeftIcon, CheckCircleIcon } from "@/icons";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { FormField } from "@/components/ui/form-field/FormField";
import { Recaptcha } from "@/components/common/Recaptcha";
import { apiClient, ApiError } from "@/lib/api-client";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth.schema";

const CAPTCHA_ENABLED = process.env.NODE_ENV === "production";

export default function RegisterPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [rootError, setRootError] = useState("");

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: RegisterInput) => {
    setIsSubmitting(true);
    setRootError("");
    try {
      await apiClient.post(
        "/auth/register",
        { name: values.name, email: values.email, password: values.password, captchaToken },
        { skipAuth: true }
      );
      setSuccess(true);
    } catch (error) {
      setRootError(error instanceof ApiError ? error.message : "Gagal mendaftar, coba lagi");
      setCaptchaToken(null);
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col flex-1 lg:w-1/2 w-full">
        <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto text-center">
          <CheckCircleIcon className="mx-auto mb-4 size-12 fill-success-500" />
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90">
            Cek email untuk verifikasi
          </h1>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Kami sudah mengirim tautan verifikasi ke email kamu. Buka email tersebut dan klik tautan
            untuk mengaktifkan akun.
          </p>
          <Button className="w-full" onClick={() => (window.location.href = "/login")}>
            Kembali ke halaman login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full">
      <div className="w-full max-w-md sm:pt-10 mx-auto mb-5">
        <Link
          href="/login"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5" />
          Kembali ke login
        </Link>
      </div>
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div className="mb-5 sm:mb-8">
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
            Daftar Akun
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Registrasi mandiri hanya untuk civitas USNI (role Pelapor)
          </p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-5">
            {rootError && <Alert variant="error" title="Gagal mendaftar" message={rootError} />}
            <FormField
              control={form.control}
              name="name"
              label={
                <>
                  Nama Lengkap <span className="text-error-500">*</span>
                </>
              }
              render={({ field }) => <Input placeholder="Budi Santoso" {...field} />}
            />
            <FormField
              control={form.control}
              name="email"
              label={
                <>
                  Email <span className="text-error-500">*</span>
                </>
              }
              hint="Gunakan domain @usni.ac.id atau @student.usni.ac.id"
              render={({ field }) => <Input placeholder="nama@student.usni.ac.id" type="email" {...field} />}
            />
            <FormField
              control={form.control}
              name="password"
              label={
                <>
                  Password <span className="text-error-500">*</span>
                </>
              }
              render={({ field }) => <Input type="password" {...field} />}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              label={
                <>
                  Konfirmasi Password <span className="text-error-500">*</span>
                </>
              }
              render={({ field }) => <Input type="password" {...field} />}
            />

            {CAPTCHA_ENABLED && <Recaptcha resetKey={captchaResetKey} onChange={setCaptchaToken} />}

            <Button className="w-full" size="sm" disabled={isSubmitting || (CAPTCHA_ENABLED && !captchaToken)}>
              {isSubmitting ? "Memproses..." : "Daftar"}
            </Button>
          </div>
        </form>
        <div className="mt-5">
          <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
            Sudah punya akun?{" "}
            <Link href="/login" className="text-brand-500 hover:text-brand-600 dark:text-brand-400">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
