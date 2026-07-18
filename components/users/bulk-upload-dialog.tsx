"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, UploadCloud, XCircle } from "lucide-react";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { apiClient, ApiError } from "@/lib/api-client";

interface BulkUploadResultRow {
  row: number;
  email: string;
  success: boolean;
  reason?: string;
}

interface BulkUploadResult {
  total: number;
  success: number;
  failed: number;
  results: BulkUploadResultRow[];
}

export function BulkUploadDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [rowCount, setRowCount] = useState(0);
  const [result, setResult] = useState<BulkUploadResult | null>(null);

  const handleFileChange = async (selected: File | null) => {
    setFile(selected);
    setResult(null);
    if (!selected) {
      setRowCount(0);
      return;
    }
    const text = await selected.text();
    const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
    setRowCount(Math.max(lines.length - 1, 0));
  };

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Pilih file CSV terlebih dahulu");
      const formData = new FormData();
      formData.append("file", file);
      return apiClient.post<BulkUploadResult>("/users/bulk-upload", formData, { isFormData: true });
    },
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(`Selesai: ${data.success} berhasil, ${data.failed} gagal`);
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal mengunggah CSV"),
  });

  const handleClose = () => {
    setFile(null);
    setRowCount(0);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onOpenChange(false);
  };

  return (
    <Modal isOpen={open} onClose={handleClose} className="max-w-lg m-4">
      <div className="p-6">
        <h4 className="mb-1 text-lg font-semibold text-gray-800 dark:text-white/90">Upload User via CSV</h4>
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          File CSV wajib memiliki kolom header: <code>name,email,roleCode</code>. Untuk role IT/AKADEMIK/BUSP,
          division otomatis diambil dari Division dengan code yang sama.
        </p>

        <div className="flex flex-col gap-4">
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500 hover:border-brand-500 dark:border-gray-700 dark:text-gray-400 dark:hover:border-brand-500">
            <UploadCloud className="size-6" />
            {file ? file.name : "Klik untuk pilih file CSV"}
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            />
          </label>

          {file && !result && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Terdeteksi <span className="font-medium text-gray-800 dark:text-white/90">{rowCount}</span> baris data.
            </p>
          )}

          {result && (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Total: {result.total} · Berhasil: {result.success} · Gagal: {result.failed}
              </p>
              {result.results.some((r) => !r.success) && (
                <div className="max-h-56 overflow-y-auto rounded-md border border-gray-200 dark:border-gray-800">
                  <Table>
                    <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                      <TableRow>
                        <TableCell isHeader className="w-14 px-3 py-2 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                          Baris
                        </TableCell>
                        <TableCell isHeader className="px-3 py-2 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                          Email
                        </TableCell>
                        <TableCell isHeader className="px-3 py-2 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                          Alasan
                        </TableCell>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                      {result.results.map((r) => (
                        <TableRow key={r.row}>
                          <TableCell className="px-3 py-2 text-xs text-gray-700 dark:text-gray-300">{r.row}</TableCell>
                          <TableCell className="px-3 py-2 text-xs text-gray-700 dark:text-gray-300">{r.email}</TableCell>
                          <TableCell className="px-3 py-2">
                            {r.success ? (
                              <span className="flex items-center gap-1 text-xs text-success-600">
                                <CheckCircle2 className="size-3.5" /> Berhasil
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs text-error-500">
                                <XCircle className="size-3.5" /> {r.reason}
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <Button size="sm" onClick={() => uploadMutation.mutate()} disabled={!file || uploadMutation.isPending}>
            {uploadMutation.isPending ? "Mengunggah..." : "Upload"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
