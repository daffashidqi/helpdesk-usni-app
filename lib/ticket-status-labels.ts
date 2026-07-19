import type { TicketStatus } from "@/lib/types";

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Belum Ditangani",
  IN_PROGRESS: "Sedang Diproses",
  PENDING: "Tertunda",
  RESOLVED: "Sudah Selesai",
  CLOSED: "Ditutup",
  REOPENED: "Dibuka Kembali",
};

export function translateTicketStatus(status: string) {
  return TICKET_STATUS_LABELS[status as TicketStatus] ?? status;
}
