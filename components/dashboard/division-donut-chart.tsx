"use client";

import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card/Card";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const CATEGORICAL_COLORS = ["#465fff", "#12b76a", "#fb6514", "#f79009", "#7a5af8", "#f04438", "#ee46bc"];

interface DivisionDatum {
  divisionId: string;
  divisionName: string;
  count: number;
}

export function DivisionDonutChart({ data, isLoading }: { data?: DivisionDatum[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Beban Tiket per Divisi</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  const chartData = data ?? [];
  const total = chartData.reduce((sum, d) => sum + d.count, 0);

  const options: ApexOptions = {
    colors: CATEGORICAL_COLORS,
    chart: { fontFamily: "Outfit, sans-serif", type: "donut" },
    labels: chartData.map((d) => d.divisionName),
    legend: { position: "bottom", fontFamily: "Outfit" },
    dataLabels: { enabled: true, formatter: (val: number) => `${val.toFixed(0)}%` },
    tooltip: { y: { formatter: (val: number) => `${val} tiket` } },
    stroke: { show: true, width: 2, colors: ["#fff"] },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Beban Tiket per Divisi</CardTitle>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <p className="py-16 text-center text-sm text-gray-500 dark:text-gray-400">Belum ada data tiket.</p>
        ) : (
          <ReactApexChart
            options={options}
            series={chartData.map((d) => d.count)}
            type="donut"
            height={280}
          />
        )}
      </CardContent>
    </Card>
  );
}
