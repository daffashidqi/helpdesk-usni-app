"use client";

import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card/Card";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface MttrDatum {
  divisionName: string;
  mttrHours: number;
}

export function MttrChart({ data, isLoading }: { data?: MttrDatum[]; isLoading: boolean }) {
  const options: ApexOptions = {
    colors: ["#465fff"],
    chart: { fontFamily: "Outfit, sans-serif", type: "bar", toolbar: { show: false } },
    plotOptions: { bar: { columnWidth: "40%", borderRadius: 5, borderRadiusApplication: "end" } },
    dataLabels: { enabled: false },
    xaxis: { categories: (data ?? []).map((d) => d.divisionName), axisBorder: { show: false }, axisTicks: { show: false } },
    grid: { yaxis: { lines: { show: true } } },
    tooltip: { y: { formatter: (val: number) => `${val.toFixed(1)} jam` } },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">MTTR per Divisi (jam)</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : !data || data.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-500 dark:text-gray-400">Belum ada data yang cukup.</p>
        ) : (
          <ReactApexChart
            options={options}
            series={[{ name: "MTTR", data: data.map((d) => Number(d.mttrHours.toFixed(1))) }]}
            type="bar"
            height={280}
          />
        )}
      </CardContent>
    </Card>
  );
}
