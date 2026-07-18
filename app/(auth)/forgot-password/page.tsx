"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EnvelopeIcon } from "@/icons";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { FormField } from "@/components/ui/form-field/FormField";
import { apiClient } from "@/lib/api-client";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validations/auth.schema";

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setIsSubmitting(true);
    try {
      await apiClient.post("/auth/forgot-password", values, { skipAuth: true });
    } catch {
      // Selalu tampilkan pesan yang sama, apapun hasilnya (cegah user enumeration)
    } finally {
      setIsSubmitting(false);
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col flex-1 lg:w-1/2 w-full">
        <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto text-center">
          <EnvelopeIcon className="mx-auto mb-4 size-10 fill-brand-500" />
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90">Cek email kamu</h1>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Jika email terdaftar, link reset password telah dikirim ke email tersebut.
          </p>
          <Link href="/login">
            <Button className="w-full">Kembali ke halaman login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div className="mb-5 sm:mb-8">
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
            Lupa Password
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Masukkan email kamu, kami akan kirimkan tautan reset password.
          </p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-5">
            <FormField
              control={form.control}
              name="email"
              label="Email"
              render={({ field }) => <Input placeholder="nama@usni.ac.id" type="email" {...field} />}
            />
            <Button className="w-full" size="sm" disabled={isSubmitting}>
              {isSubmitting ? "Mengirim..." : "Kirim Tautan Reset"}
            </Button>
          </div>
        </form>
        <div className="mt-5">
          <Link href="/login" className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400">
            Kembali ke login
          </Link>
        </div>
      </div>
    </div>
  );
}
