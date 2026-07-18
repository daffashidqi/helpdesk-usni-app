"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircleIcon, ErrorIcon, TimeIcon } from "@/icons";
import Button from "@/components/ui/button/Button";
import { apiClient, ApiError } from "@/lib/api-client";

type Status = "loading" | "success" | "error";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;

    apiClient
      .get(`/auth/verify-email?token=${encodeURIComponent(token)}`, { skipAuth: true })
      .then(() => setStatus("success"))
      .catch((error) => {
        setStatus("error");
        setMessage(error instanceof ApiError ? error.message : "Verifikasi gagal, tautan mungkin kedaluwarsa.");
      });
  }, [token]);

  if (!token) {
    return (
      <div className="flex flex-col flex-1 lg:w-1/2 w-full">
        <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto text-center">
          <ErrorIcon className="mx-auto mb-4 size-10 fill-error-500" />
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90">Verifikasi gagal</h1>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Tautan verifikasi tidak valid, token tidak ditemukan.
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
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto text-center">
        {status === "loading" && <TimeIcon className="mx-auto mb-4 size-10 animate-spin fill-brand-500" />}
        {status === "success" && <CheckCircleIcon className="mx-auto mb-4 size-10 fill-success-500" />}
        {status === "error" && <ErrorIcon className="mx-auto mb-4 size-10 fill-error-500" />}
        <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90">
          {status === "loading" && "Memverifikasi email..."}
          {status === "success" && "Email berhasil diverifikasi"}
          {status === "error" && "Verifikasi gagal"}
        </h1>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {status === "success" && "Akun kamu sudah aktif, silakan masuk."}
          {status === "error" && message}
        </p>
        {status !== "loading" && (
          <Link href="/login">
            <Button className="w-full">Kembali ke halaman login</Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
