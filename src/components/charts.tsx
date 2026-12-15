import { useId, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CATEGORY_ORDER, CATEGORIES } from "../lib/reputation";
import type { CategoryId } from "../types";
import { cn } from "../utils/cn";
import { ScoreRing } from "./ui";

/* -------------------------------------------------------------------------- */
/*  Reputation trend                                                          */
/* -------------------------------------------------------------------------- */

export interface TrendPoint {
  label: string;
  points: number;
  cumulative: number;
  records: number;
}

function TrendTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload as TrendPoint;
  return (
    <div className="rounded-lg border border-line bg-[#0a131d] px-3 py-2 shadow-panel">
      <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">{label}</div>
      <div className="mt-1 text-[13px] font-medium text-white">{point.cumulative} pts total</div>
      <div className="text-[11px] text-mint">+{point.points} this month</div>
      <div className="text-[11px] text-slate-500">{point.records} verified record(s)</div>
    </div>
  );
}

export function ScoreTrendChart({
  data,
  height = 190,
  color = "#3ee0a8",
  showRecords = false,
  className,
}: {
  data: TrendPoint[];
  height?: number;
  color?: string;
  showRecords?: boolean;
  className?: string;
}) {
  const rawId = useId().replace(/[:]/g, "");
  return (
    <div className={cn("w-full", className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`area-${rawId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke="#141f2b"
            strokeDasharray="3 6"
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#5d7085", fontSize: 10 }}
            dy={8}
            interval="preserveStartEnd"
            minTickGap={24}
          />
          <YAxis hide domain={["dataMin - 2", "auto"]} />
          <Tooltip content={<TrendTooltip />} cursor={{ stroke: "#2a3b4d", strokeDasharray: "3 4" }} />
          <Area
            type="monotone"
            dataKey={showRecords ? "records" : "cumulative"}
            stroke={color}
            strokeWidth={2}
            fill={`url(#area-${rawId})`}
            activeDot={{ r: 4, strokeWidth: 2, stroke: "#05080d", fill: color }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Category donut                                                            */
/* -------------------------------------------------------------------------- */

export function CategoryDonut({
  breakdown,
  total,
  size = 176,
  centerLabel = "total",
}: {
  breakdown: Record<CategoryId, number>;
  total: number;
  size?: number;
  centerLabel?: string;
}) {
  const data = CATEGORY_ORDER.map((id) => ({
    name: CATEGORIES[id].label,
    short: CATEGORIES[id].short,
    value: breakdown[id],
    color: CATEGORIES[id].color,
  })).filter((entry) => entry.value > 0);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-7">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.length ? data : [{ name: "No records", value: 1, color: "#1c2a38", short: "—" }]}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="92%"
              paddingAngle={data.length > 1 ? 3 : 0}
              cornerRadius={4}
              stroke="none"
              startAngle={90}
              endAngle={-270}
            >
              {(data.length ? data : [{ color: "#1c2a38" }]).map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[30px] leading-none font-medium tracking-[-0.04em] text-white">{total}</span>
          <span className="mt-1 text-[10px] uppercase tracking-[0.16em] text-slate-500">{centerLabel}</span>
        </div>
      </div>
      <div className="w-full space-y-2.5">
        {CATEGORY_ORDER.map((id) => {
          const value = breakdown[id];
          const meta = CATEGORIES[id];
          return (
            <div key={id} className="flex items-center justify-between gap-3 text-[12px]">
              <span className="flex items-center gap-2 text-slate-400">
                <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                {meta.short}
              </span>
              <span className="font-mono text-[11.5px] text-slate-300">
                {value > 0 ? `${value} pts` : "—"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DonutTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-line bg-[#0a131d] px-3 py-2 text-[11.5px] shadow-panel">
      <div className="font-medium text-white">{entry.name}</div>
      <div className="text-slate-400">{entry.value} points</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Weight bars                                                               */
/* -------------------------------------------------------------------------- */

export function WeightBars({
  breakdown,
  counts,
  total,
}: {
  breakdown: Record<CategoryId, number>;
  counts?: Record<CategoryId, number>;
  total?: number;
}) {
  const max = Math.max(1, ...CATEGORY_ORDER.map((id) => breakdown[id]));
  return (
    <div className="space-y-4">
      {CATEGORY_ORDER.map((id) => {
        const meta = CATEGORIES[id];
        const value = breakdown[id];
        return (
          <div key={id}>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[12.5px] text-slate-300">
                <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                {meta.label}
              </span>
              <span className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                {counts ? <span className="text-slate-600">{counts[id]} rec</span> : null}
                <span style={{ color: value ? meta.color : "#55677a" }}>{value} pts</span>
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(value / max) * 100}%`,
                  backgroundColor: meta.color,
                  opacity: value ? 1 : 0,
                }}
              />
            </div>
          </div>
        );
      })}
      {typeof total === "number" ? (
        <div className="flex items-center justify-between border-t border-line/70 pt-3 text-[12px]">
          <span className="text-slate-500">Reputation total</span>
          <span className="font-mono text-[13px] text-white">{total} pts</span>
        </div>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sparkline                                                                 */
/* -------------------------------------------------------------------------- */

export function Sparkline({
  values,
  width = 120,
  height = 36,
  color = "#3ee0a8",
}: {
  values: number[];
  width?: number;
  height?: number;
  color?: string;
}) {
  const rawId = useId().replace(/[:]/g, "");
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const step = width / (values.length - 1);
  const points = values.map((value, index) => {
    const x = index * step;
    const y = height - 3 - ((value - min) / span) * (height - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const line = `M ${points.join(" L ")}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id={`spark-${rawId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L ${width},${height} L 0,${height} Z`} fill={`url(#spark-${rawId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Reputation simulator (client-side only, clearly labelled)                  */
/* -------------------------------------------------------------------------- */

export function ScoreSimulator({ className }: { className?: string }) {
  const [counts, setCounts] = useState<Record<CategoryId, number>>({
    project: 2,
    opensource: 2,
    community: 1,
    achievement: 1,
    mentorship: 1,
  });

  const total = CATEGORY_ORDER.reduce(
    (sum, id) => sum + counts[id] * CATEGORIES[id].points,
    0,
  );

  const adjust = (id: CategoryId, delta: number) => {
    setCounts((current) => ({
      ...current,
      [id]: Math.max(0, Math.min(6, current[id] + delta)),
    }));
  };

  return (
    <div className={cn("grid gap-6 lg:grid-cols-[1fr_1.15fr]", className)}>
      <div className="flex flex-col items-center justify-center rounded-xl border border-line/70 bg-[#080f17]/80 p-6">
        <ScoreRing score={total} max={150} size={160} />
        <p className="mt-5 text-center text-[11.5px] leading-relaxed text-slate-500">
          Illustrative score from a weighted record set.
          <br />
          <span className="text-slate-400">Not a blockchain transaction.</span>
        </p>
      </div>
      <div className="space-y-3">
        {CATEGORY_ORDER.map((id) => {
          const meta = CATEGORIES[id];
          return (
            <div
              key={id}
              className="flex items-center justify-between gap-3 rounded-lg border border-line/60 bg-white/[0.015] px-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[12.5px] text-slate-200">
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                  {meta.label}
                </div>
                <div className="mt-0.5 pl-3.5 font-mono text-[10.5px] text-slate-500">
                  {meta.points} pts / record
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => adjust(id, -1)}
                  disabled={counts[id] === 0}
                  className="flex size-6 items-center justify-center rounded-md border border-line text-slate-400 transition-colors hover:border-slate-500 hover:text-white disabled:opacity-30"
                  aria-label={`Remove ${meta.label} record`}
                >
                  −
                </button>
                <span className="w-5 text-center font-mono text-[12px] text-slate-200">{counts[id]}</span>
                <button
                  type="button"
                  onClick={() => adjust(id, 1)}
                  disabled={counts[id] === 6}
                  className="flex size-6 items-center justify-center rounded-md border border-line text-slate-400 transition-colors hover:border-slate-500 hover:text-white disabled:opacity-30"
                  aria-label={`Add ${meta.label} record`}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
