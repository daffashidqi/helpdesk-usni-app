import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { TICKET_STATUS_LABELS } from "@/lib/ticket-status-labels";
import type { DashboardSummary } from "@/lib/types";

function StatTile({ label, value, isLoading }: { label: string; value: string | number; isLoading?: boolean }) {
  return (
    <Card>
      <CardHeader className="pb-2 border-b-0">
        <CardTitle className="text-sm font-normal text-gray-500 dark:text-gray-400">{label}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <p className="text-3xl font-semibold tabular-nums text-gray-800 dark:text-white/90">{value}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function SummaryCards({ summary, isLoading }: { summary?: DashboardSummary; isLoading: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile label="Total Tiket" value={summary?.total ?? 0} isLoading={isLoading} />
      <StatTile label="Dibuat Hari Ini" value={summary?.createdToday ?? 0} isLoading={isLoading} />
      <StatTile label="Dibuat Minggu Ini" value={summary?.createdThisWeek ?? 0} isLoading={isLoading} />
      <StatTile label="Dibuat Bulan Ini" value={summary?.createdThisMonth ?? 0} isLoading={isLoading} />
      {summary?.byStatus.map((item) => (
        <StatTile
          key={item.status}
          label={TICKET_STATUS_LABELS[item.status] ?? item.status}
          value={item.total}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}
