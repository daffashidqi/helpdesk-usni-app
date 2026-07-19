"use client";

import { AdminGuard } from "@/components/admin/admin-guard";
import { LogsTable } from "@/components/logs/logs-table";

export default function AdminLogsPage() {
  return (
    <AdminGuard>
      <LogsTable />
    </AdminGuard>
  );
}
