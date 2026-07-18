"use client";

import { AdminGuard } from "@/components/admin/admin-guard";
import { RatingsTable } from "@/components/ratings/ratings-table";

export default function AdminRatingsPage() {
  return (
    <AdminGuard>
      <RatingsTable
        title="Semua Rating"
        description="Seluruh rating kepuasan (CSAT) dari pelapor di semua divisi."
        showAssignee
      />
    </AdminGuard>
  );
}
