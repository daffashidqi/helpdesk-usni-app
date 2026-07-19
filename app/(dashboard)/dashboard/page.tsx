"use client";

import { useMemo, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import DatePicker from "@/components/form/date-picker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { DivisionDonutChart } from "@/components/dashboard/division-donut-chart";
import { MttrChart } from "@/components/dashboard/mttr-chart";
import { SlaBreachChart } from "@/components/dashboard/sla-breach-chart";
import { useAuth } from "@/lib/auth-context";
import { useDivisions } from "@/lib/hooks/use-divisions";
import { apiClient } from "@/lib/api-client";
import { buildQueryString, queryKeys } from "@/lib/query-keys";
import type {
  DashboardCsat,
  DashboardMttr,
  DashboardSlaBreach,
  DashboardSummary,
  ListResponse,
} from "@/lib/types";

const AGENT_CODES = ["IT", "AKADEMIK", "BUSP"];

function DateRangeFilter({
  dateFrom,
  dateTo,
  onDateFrom,
  onDateTo,
}: {
  dateFrom: string;
  dateTo: string;
  onDateFrom: (v: string) => void;
  onDateTo: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-40">
        <DatePicker
          id="dashboard-date-from"
          label="Dari Tanggal"
          placeholder="Pilih tanggal"
          defaultDate={dateFrom || undefined}
          onChange={(_dates, dateStr) => onDateFrom(dateStr)}
        />
      </div>
      <div className="w-40">
        <DatePicker
          id="dashboard-date-to"
          label="Sampai Tanggal"
          placeholder="Pilih tanggal"
          defaultDate={dateTo || undefined}
          onChange={(_dates, dateStr) => onDateTo(dateStr)}
        />
      </div>
    </div>
  );
}

function CsatCard({ csat, isLoading }: { csat?: DashboardCsat; isLoading: boolean }) {
  const latestRatings = csat?.latestRatings ?? [];

  return (
    <Card>
      <CardHeader className="pb-2 border-b-0">
        <CardTitle className="text-sm font-normal text-gray-500 dark:text-gray-400">Rata-rata CSAT</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <>
            <div className="flex items-center gap-2">
              <p className="text-3xl font-semibold tabular-nums text-gray-800 dark:text-white/90">
                {csat?.averageScore?.toFixed(1) ?? "-"}
              </p>
              <Star className="size-5 fill-amber-400 text-amber-400" />
              <span className="text-sm text-gray-500 dark:text-gray-400">({csat?.totalRatings ?? 0} rating)</span>
            </div>
            {latestRatings.length > 0 && (
              <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                <p className="text-xs font-medium uppercase text-gray-400 dark:text-gray-500">
                  Rating Terakhir
                </p>
                {latestRatings.map((rating, i) => (
                  <div key={`${rating.ticketNumber}-${i}`} className={i > 0 ? "border-t border-gray-100 pt-3 dark:border-gray-800" : ""}>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className={`size-3.5 ${
                            starIdx < rating.score ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-gray-700"
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-xs text-gray-500 dark:text-gray-400">
                        {format(new Date(rating.createdAt), "d MMM yyyy", { locale: localeId })}
                      </span>
                    </div>
                    {rating.feedback && (
                      <p className="mt-1.5 text-sm italic text-gray-700 dark:text-gray-300">&ldquo;{rating.feedback}&rdquo;</p>
                    )}
                    <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                      {rating.reporterName} · {rating.ticketNumber} — {rating.ticketTitle}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function PelaporDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["my-tickets-summary"],
    queryFn: () => apiClient.get<ListResponse<{ status: string }>>("/tickets?limit=100"),
  });

  const counts = useMemo(() => {
    const tickets = data?.items ?? [];
    const map: Record<string, number> = {};
    tickets.forEach((t) => {
      map[t.status] = (map[t.status] ?? 0) + 1;
    });
    return map;
  }, [data]);

  const items = [
    { label: "Total Tiket Saya", value: data?.pagination.total ?? 0 },
    { label: "Belum Ditangani", value: counts.OPEN ?? 0 },
    { label: "Sedang Diproses", value: (counts.IN_PROGRESS ?? 0) + (counts.PENDING ?? 0) },
    { label: "Selesai", value: (counts.RESOLVED ?? 0) + (counts.CLOSED ?? 0) },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardHeader className="pb-2 border-b-0">
            <CardTitle className="text-sm font-normal text-gray-500 dark:text-gray-400">{item.label}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-3xl font-semibold tabular-nums text-gray-800 dark:text-white/90">{item.value}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AgentDashboard() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const params = { dateFrom: dateFrom || undefined, dateTo: dateTo || undefined };

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: queryKeys.dashboardSummary(params),
    queryFn: () => apiClient.get<DashboardSummary>(`/dashboard/summary${buildQueryString(params)}`),
  });
  const { data: mttr, isLoading: loadingMttr } = useQuery({
    queryKey: queryKeys.dashboardMttr(params),
    queryFn: () => apiClient.get<DashboardMttr>(`/dashboard/mttr${buildQueryString(params)}`),
  });
  const { data: sla, isLoading: loadingSla } = useQuery({
    queryKey: queryKeys.dashboardSlaBreach(params),
    queryFn: () => apiClient.get<DashboardSlaBreach>(`/dashboard/sla-breach-rate${buildQueryString(params)}`),
  });
  const { data: csat, isLoading: loadingCsat } = useQuery({
    queryKey: queryKeys.dashboardCsat(params),
    queryFn: () => apiClient.get<DashboardCsat>(`/dashboard/csat${buildQueryString(params)}`),
  });

  return (
    <div className="flex flex-col gap-6">
      <DateRangeFilter dateFrom={dateFrom} dateTo={dateTo} onDateFrom={setDateFrom} onDateTo={setDateTo} />
      <SummaryCards summary={summary} isLoading={loadingSummary} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2 border-b-0">
            <CardTitle className="text-sm font-normal text-gray-500 dark:text-gray-400">MTTR</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {loadingMttr ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-3xl font-semibold tabular-nums text-gray-800 dark:text-white/90">
                {mttr?.mttrHours?.toFixed(1) ?? "-"} jam
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 border-b-0">
            <CardTitle className="text-sm font-normal text-gray-500 dark:text-gray-400">SLA Breach Rate</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {loadingSla ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-3xl font-semibold tabular-nums text-gray-800 dark:text-white/90">
                {sla?.breachRatePercent?.toFixed(1) ?? "-"}%
              </p>
            )}
          </CardContent>
        </Card>
        <CsatCard csat={csat} isLoading={loadingCsat} />
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { data: divisions } = useDivisions();
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const dateParams = { dateFrom: dateFrom || undefined, dateTo: dateTo || undefined };

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: queryKeys.dashboardSummary(dateParams),
    queryFn: () => apiClient.get<DashboardSummary>(`/dashboard/summary${buildQueryString(dateParams)}`),
  });
  const { data: csat, isLoading: loadingCsat } = useQuery({
    queryKey: queryKeys.dashboardCsat(dateParams),
    queryFn: () => apiClient.get<DashboardCsat>(`/dashboard/csat${buildQueryString(dateParams)}`),
  });

  const mttrQueries = useQueries({
    queries: (divisions ?? []).map((division) => ({
      queryKey: queryKeys.dashboardMttr({ ...dateParams, divisionId: division.id }),
      queryFn: () =>
        apiClient.get<DashboardMttr>(
          `/dashboard/mttr${buildQueryString({ ...dateParams, divisionId: division.id })}`
        ),
      enabled: !!divisions,
    })),
  });

  const slaQueries = useQueries({
    queries: (divisions ?? []).map((division) => ({
      queryKey: queryKeys.dashboardSlaBreach({ ...dateParams, divisionId: division.id }),
      queryFn: () =>
        apiClient.get<DashboardSlaBreach>(
          `/dashboard/sla-breach-rate${buildQueryString({ ...dateParams, divisionId: division.id })}`
        ),
      enabled: !!divisions,
    })),
  });

  const mttrData = (divisions ?? []).map((division, index) => ({
    divisionName: division.name,
    mttrHours: mttrQueries[index]?.data?.mttrHours ?? 0,
  }));

  const slaData = (divisions ?? []).map((division, index) => ({
    divisionName: division.name,
    breachRatePercent: slaQueries[index]?.data?.breachRatePercent ?? 0,
  }));

  const isLoadingCharts = mttrQueries.some((q) => q.isLoading) || slaQueries.some((q) => q.isLoading);

  return (
    <div className="flex flex-col gap-6">
      <DateRangeFilter dateFrom={dateFrom} dateTo={dateTo} onDateFrom={setDateFrom} onDateTo={setDateTo} />
      <SummaryCards summary={summary} isLoading={loadingSummary} />
      <div className="grid gap-4 lg:grid-cols-2">
        <DivisionDonutChart
          data={summary?.byDivision?.map((d) => ({
            divisionId: d.divisionId,
            divisionName: d.divisionName,
            count: d.total,
          }))}
          isLoading={loadingSummary}
        />
        <CsatCard csat={csat} isLoading={loadingCsat} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <MttrChart data={mttrData} isLoading={isLoadingCharts} />
        <SlaBreachChart data={slaData} isLoading={isLoadingCharts} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const roleCode = user?.role;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Ringkasan aktivitas helpdesk USNI.</p>
      </div>

      {roleCode === "ADMIN" && <AdminDashboard />}
      {roleCode && AGENT_CODES.includes(roleCode) && <AgentDashboard />}
      {roleCode === "PELAPOR" && <PelaporDashboard />}
    </div>
  );
}
