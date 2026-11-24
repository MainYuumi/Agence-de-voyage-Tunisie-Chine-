"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const MARK = "#9A5B3A"; // single series: brand earth, validated >= 3:1 on the surface
const INK = "#1C1A17";
const MUTED = "#6B635A";
const RULE = "#D9CFC1";
const SURFACE = "#FBF8F3";

const eur = (n: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
const eurShort = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)} k€` : `${n} €`);

type TooltipProps = { active?: boolean; payload?: Array<{ value?: number; payload?: Record<string, unknown> }>; label?: string };

function ChartTooltip({ active, payload, label, format }: TooltipProps & { format: (v: number) => string; unit?: string }) {
  if (!active || !payload?.length) return null;
  const value = Number(payload[0].value ?? 0);
  const name = (payload[0].payload?.name as string) ?? label;
  return (
    <div className="border border-rule bg-surface px-3 py-2 text-xs" style={{ color: INK }}>
      <p style={{ color: MUTED }}>{name}</p>
      <p className="mt-0.5 font-semibold">{format(value)}</p>
    </div>
  );
}

export function RevenueChart({ data }: { data: { month: string; revenue: number }[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke={RULE} strokeDasharray="2 4" />
          <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: RULE }} tick={{ fill: MUTED, fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: MUTED, fontSize: 12 }} tickFormatter={eurShort} width={56} />
          <Tooltip cursor={{ fill: "rgba(28,26,23,0.05)" }} content={<ChartTooltip format={eur} />} />
          <Bar dataKey="revenue" name="Chiffre d’affaires" fill={MARK} radius={[4, 4, 0, 0]} maxBarSize={48} stroke={SURFACE} strokeWidth={2} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopToursChart({ data }: { data: { name: string; bookings: number }[] }) {
  const height = Math.max(160, data.length * 44 + 24);
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }} barCategoryGap="30%">
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} tick={{ fill: INK, fontSize: 12 }} width={170} />
          <Tooltip cursor={{ fill: "rgba(28,26,23,0.05)" }} content={<ChartTooltip format={(v) => `${v} réservation${v > 1 ? "s" : ""}`} />} />
          <Bar dataKey="bookings" name="Réservations" fill={MARK} radius={[0, 4, 4, 0]} maxBarSize={22}>
            <LabelList dataKey="bookings" position="right" style={{ fill: INK, fontSize: 12 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
