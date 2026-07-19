"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UploadCloud } from "lucide-react";
import { AdminGuard } from "@/components/admin/admin-guard";
import Button from "@/components/ui/button/Button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog/ConfirmDialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { apiClient, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { useSystemSettings, logoUrl } from "@/lib/hooks/use-settings";
import type { SystemSettings } from "@/lib/types";

const MAX_LOGO_SIZE_MB = 2;

function LogoSettings() {
  const queryClient = useQueryClient();
  const { data: settings } = useSystemSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const currentLogo = logoUrl(settings?.logoPath);

  const handleFileChange = (selected: File | null) => {
    setFile(selected);
    setPreview(selected ? URL.createObjectURL(selected) : null);
  };

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Pilih file logo terlebih dahulu");
      const formData = new FormData();
      formData.append("logo", file);
      return apiClient.post<SystemSettings>("/settings/logo", formData, { isFormData: true });
    },
    onSuccess: () => {
      toast.success("Logo dan favicon berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: queryKeys.settings });
      setFile(null);
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal mengunggah logo"),
  });

  const resetMutation = useMutation({
    mutationFn: () => apiClient.delete<SystemSettings>("/settings/logo"),
    onSuccess: () => {
      toast.success("Logo dan favicon dikembalikan ke default");
      queryClient.invalidateQueries({ queryKey: queryKeys.settings });
      setResetDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "Gagal mereset logo");
      setResetDialogOpen(false);
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Logo & Favicon Aplikasi</CardTitle>
        <CardDescription>
          File yang sama dipakai sebagai logo (sidebar, header, halaman login) sekaligus favicon tab browser. Format
          PNG/JPG/SVG/WEBP, maksimal {MAX_LOGO_SIZE_MB}MB.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="flex size-20 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-white/5">
            {preview || currentLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview ?? currentLogo ?? ""}
                alt="Logo saat ini"
                className="max-h-16 max-w-16 object-contain"
              />
            ) : (
              <span className="text-xs text-gray-400">Default</span>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {currentLogo ? "Logo kustom sedang aktif." : "Memakai logo default USNI Helpdesk."}
            </p>
            {currentLogo && (
              <button
                type="button"
                onClick={() => setResetDialogOpen(true)}
                className="w-fit text-sm text-error-500 hover:underline"
              >
                Kembalikan ke default
              </button>
            )}
          </div>
        </div>

        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500 hover:border-brand-500 dark:border-gray-700 dark:text-gray-400 dark:hover:border-brand-500">
          <UploadCloud className="size-6" />
          {file ? file.name : "Klik untuk pilih file logo baru"}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          />
        </label>

        <div className="flex justify-end">
          <Button size="sm" onClick={() => uploadMutation.mutate()} disabled={!file || uploadMutation.isPending}>
            {uploadMutation.isPending ? "Mengunggah..." : "Simpan Logo"}
          </Button>
        </div>
      </CardContent>

      <ConfirmDialog
        open={resetDialogOpen}
        onOpenChange={setResetDialogOpen}
        title="Kembalikan logo & favicon ke default?"
        description="Logo dan favicon kustom akan dihapus, aplikasi kembali memakai logo bawaan USNI Helpdesk."
        confirmLabel="Kembalikan"
        destructive
        isConfirming={resetMutation.isPending}
        onConfirm={() => resetMutation.mutate()}
      />
    </Card>
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminGuard>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">Pengaturan</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Pengaturan umum aplikasi Helpdesk USNI.</p>
        </div>
        <LogoSettings />
      </div>
    </AdminGuard>
  );
}
