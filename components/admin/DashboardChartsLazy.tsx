"use client";

import dynamic from "next/dynamic";

// Recharts is ~100 kB: load it after the dashboard's KPIs and tables are on screen.
const placeholder = (height: string) =>
  function ChartPlaceholder() {
    return <div className={`${height} w-full animate-pulse bg-rule/30`} aria-hidden />;
  };

export const RevenueChart = dynamic(() => import("./DashboardCharts").then((m) => m.RevenueChart), {
  ssr: false,
  loading: placeholder("h-72"),
});

export const TopToursChart = dynamic(() => import("./DashboardCharts").then((m) => m.TopToursChart), {
  ssr: false,
  loading: placeholder("h-56"),
});
