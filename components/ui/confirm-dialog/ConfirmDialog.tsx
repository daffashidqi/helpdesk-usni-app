"use client";

import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Konfirmasi",
  isConfirming = false,
  destructive = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  isConfirming?: boolean;
  destructive?: boolean;
  onConfirm: () => void;
}) {
  return (
    <Modal isOpen={open} onClose={() => onOpenChange(false)} className="max-w-md m-4">
      <div className="p-6">
        <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">{title}</h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">{description}</p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            size="sm"
            className={destructive ? "!bg-error-500 hover:!bg-error-600" : undefined}
            disabled={isConfirming}
            onClick={onConfirm}
          >
            {isConfirming ? "Memproses..." : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
