const HISTORY_ACTION_LABELS: Record<string, string> = {
  TICKET_CREATED: "Tiket dibuat",
  ASSIGNED: "Tiket di-assign ke agen",
  TICKET_ASSIGNED: "Tiket di-assign ke agen",
  ASSIGNED_BY_ADMIN: "Tiket di-assign oleh admin",
  REASSIGNED_DIVISION: "Tiket dipindahkan ke divisi lain",
  STATUS_CHANGED: "Status tiket diperbarui",
  STATUS_CHANGED_BY_ADMIN: "Status tiket diubah oleh admin",
  EDITED_BY_ADMIN: "Tiket diedit oleh admin",
  REOPENED: "Tiket dibuka kembali",
  COMMENT_ADDED: "Komentar ditambahkan",
  COMMENT_DELETED_BY_ADMIN: "Komentar dihapus oleh admin",
};

export function translateHistoryAction(action: string) {
  return HISTORY_ACTION_LABELS[action] ?? action;
}
