"use client";

import { AgentGuard } from "@/components/admin/agent-guard";
import { RatingsTable } from "@/components/ratings/ratings-table";

export default function MyRatingsPage() {
  return (
    <AgentGuard>
      <RatingsTable
        title="Rating Saya"
        description="Rating kepuasan (CSAT) dari tiket yang kamu selesaikan."
      />
    </AgentGuard>
  );
}
