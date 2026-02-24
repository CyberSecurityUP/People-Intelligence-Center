"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { WellbeingCheckinForm } from "@/components/forms/wellbeing-checkin-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  AlertTriangle,
  Battery,
  Scale,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

const CHART_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#f97316",
];

interface ScatterPoint {
  x: number;
  y: number;
  name: string;
  burnoutRisk: number;
}

interface TrendPoint {
  date: string;
  energy: number;
  stress: number;
  mood: number;
  balance: number;
}

interface HeatmapRow {
  employeeName: string;
  energy: number;
  stress: number;
  workload: number;
  balance: number;
  mood: number;
}

interface EmployeeHistory {
  employeeName: string;
  checkins: {
    date: string;
    energyLevel: number;
    stressLevel: number;
    workloadRating: number;
    workLifeBalance: number;
    mood: number;
    burnoutRiskScore: number | null;
    notes: string | null;
  }[];
}

interface WellbeingData {
  kpis: {
    totalCheckins: number;
    avgEnergy: number;
    highBurnoutCount: number;
    avgWorkLifeBalance: number;
  };
  scatterData: ScatterPoint[];
  trendData: TrendPoint[];
  heatmapData: HeatmapRow[];
  individualHistory: EmployeeHistory[];
}

function getBurnoutColor(risk: number): string {
  if (risk < 0.3) return "#10b981";
  if (risk <= 0.6) return "#f59e0b";
  return "#ef4444";
}

function getHeatmapColor(value: number, isNegative: boolean): string {
  // For positive metrics (energy, balance, mood): 5=green, 1=red
  // For negative metrics (stress, workload): 1=green, 5=red
  const effectiveValue = isNegative ? 6 - value : value;

  if (effectiveValue >= 4.5) return "bg-green-600 text-white";
  if (effectiveValue >= 3.5) return "bg-green-400 text-white";
  if (effectiveValue >= 2.5) return "bg-yellow-400 text-gray-900";
  if (effectiveValue >= 1.5) return "bg-orange-400 text-white";
  return "bg-red-500 text-white";
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ScatterPoint;
  }>;
}

function ScatterTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div
        className="rounded-lg border p-3 shadow-md"
        style={{
          backgroundColor: "hsl(var(--card))",
          borderColor: "hsl(var(--border))",
          color: "hsl(var(--card-foreground))",
        }}
      >
        <p className="font-medium">{data.name}</p>
        <p className="text-sm text-muted-foreground">
          Stress: {data.x} | Energy: {data.y}
        </p>
        <p className="text-sm">
          Burnout Risk:{" "}
          <span
            style={{ color: getBurnoutColor(data.burnoutRisk) }}
            className="font-medium"
          >
            {(data.burnoutRisk * 100).toFixed(0)}%
          </span>
        </p>
      </div>
    );
  }
  return null;
}

export function WellbeingClient({ data, role }: { data: WellbeingData; role: string }) {
  const t = useTranslations("wellbeing");
  const [expandedEmployee, setExpandedEmployee] = useState<string | null>(null);

  const {
    kpis,
    scatterData,
    trendData,
    heatmapData,
    individualHistory,
  } = data;

  const heatmapDimensions = [
    { key: "energy" as const, label: t("energyLevel"), isNegative: false },
    { key: "stress" as const, label: t("stressLevel"), isNegative: true },
    { key: "workload" as const, label: t("workload"), isNegative: true },
    { key: "balance" as const, label: t("workLifeBalance"), isNegative: false },
    { key: "mood" as const, label: t("mood"), isNegative: false },
  ];

  return (
    <div>
      <div className="flex items-start justify-between mb-0">
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
        <WellbeingCheckinForm />
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title={t("checkin")}
          value={kpis.totalCheckins}
          subtitle="Total check-ins"
          icon={Activity}
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title={t("energyLevel")}
          value={kpis.avgEnergy.toFixed(1)}
          subtitle="Avg. score (1-5)"
          icon={Battery}
          iconColor="text-green-600 dark:text-green-400"
        />
        <StatCard
          title={t("burnoutRisk")}
          value={kpis.highBurnoutCount}
          subtitle={t("highRisk")}
          icon={AlertTriangle}
          iconColor="text-red-600 dark:text-red-400"
        />
        <StatCard
          title={t("workLifeBalance")}
          value={kpis.avgWorkLifeBalance.toFixed(1)}
          subtitle="Avg. score (1-5)"
          icon={Scale}
          iconColor="text-purple-600 dark:text-purple-400"
        />
      </div>

      {/* Charts Row: Scatter + Trend */}
      <div className="grid gap-6 lg:grid-cols-2 mb-6">
        {/* Burnout Risk Scatter Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("burnoutRisk")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <ScatterChart>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-muted"
                />
                <XAxis
                  type="number"
                  dataKey="x"
                  name={t("stressLevel")}
                  domain={[0, 5]}
                  className="text-xs"
                  tick={{ fill: "currentColor" }}
                  tickLine={{ stroke: "currentColor" }}
                  label={{
                    value: t("stressLevel"),
                    position: "insideBottom",
                    offset: -5,
                    style: { fill: "currentColor" },
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name={t("energyLevel")}
                  domain={[0, 5]}
                  className="text-xs"
                  tick={{ fill: "currentColor" }}
                  tickLine={{ stroke: "currentColor" }}
                  label={{
                    value: t("energyLevel"),
                    angle: -90,
                    position: "insideLeft",
                    style: { fill: "currentColor" },
                  }}
                />
                <Tooltip content={<ScatterTooltip />} />
                <Scatter data={scatterData} fill="#8884d8">
                  {scatterData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getBurnoutColor(entry.burnoutRisk)}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
            <div className="flex items-center justify-center gap-4 mt-2 text-xs">
              <div className="flex items-center gap-1">
                <span className="inline-block h-3 w-3 rounded-full bg-green-500" />
                {t("lowRisk")} (&lt; 0.3)
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block h-3 w-3 rounded-full bg-yellow-500" />
                {t("moderateRisk")} (0.3-0.6)
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block h-3 w-3 rounded-full bg-red-500" />
                {t("highRisk")} (&gt; 0.6)
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Wellbeing Trend Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("wellbeingTrend")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={trendData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-muted"
                />
                <XAxis
                  dataKey="date"
                  className="text-xs"
                  tick={{ fill: "currentColor" }}
                  tickLine={{ stroke: "currentColor" }}
                />
                <YAxis
                  domain={[0, 5]}
                  className="text-xs"
                  tick={{ fill: "currentColor" }}
                  tickLine={{ stroke: "currentColor" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--card-foreground))",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke={CHART_COLORS[3]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  name={t("energyLevel")}
                />
                <Line
                  type="monotone"
                  dataKey="stress"
                  stroke={CHART_COLORS[5]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  name={t("stressLevel")}
                />
                <Line
                  type="monotone"
                  dataKey="mood"
                  stroke={CHART_COLORS[0]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  name={t("mood")}
                />
                <Line
                  type="monotone"
                  dataKey="balance"
                  stroke={CHART_COLORS[1]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  name={t("workLifeBalance")}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Team Wellbeing Heatmap */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("teamWellbeing")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative w-full overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium text-foreground">
                    Employee
                  </th>
                  {heatmapDimensions.map((dim) => (
                    <th
                      key={dim.key}
                      className="text-center p-2 font-medium text-foreground"
                    >
                      {dim.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatmapData.map((row) => (
                  <tr key={row.employeeName} className="border-b">
                    <td className="p-2 font-medium">{row.employeeName}</td>
                    {heatmapDimensions.map((dim) => (
                      <td key={dim.key} className="p-1 text-center">
                        <span
                          className={`inline-flex h-8 w-12 items-center justify-center rounded text-xs font-bold ${getHeatmapColor(
                            row[dim.key],
                            dim.isNegative
                          )}`}
                        >
                          {row[dim.key]}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Individual Check-in History */}
      <Card>
        <CardHeader>
          <CardTitle>{t("checkin")} History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {individualHistory.map((employee) => {
              const isExpanded = expandedEmployee === employee.employeeName;
              const latestCheckin = employee.checkins[0];
              const burnoutRisk = latestCheckin?.burnoutRiskScore ?? 0;

              return (
                <Card key={employee.employeeName} className="border">
                  <button
                    className="w-full text-left"
                    onClick={() =>
                      setExpandedEmployee(
                        isExpanded ? null : employee.employeeName
                      )
                    }
                  >
                    <CardContent className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">
                          {employee.employeeName}
                        </span>
                        <Badge
                          className={
                            burnoutRisk >= 0.7
                              ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                              : burnoutRisk >= 0.3
                                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          }
                          variant="outline"
                        >
                          {burnoutRisk >= 0.7
                            ? t("highRisk")
                            : burnoutRisk >= 0.3
                              ? t("moderateRisk")
                              : t("lowRisk")}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {employee.checkins.length} check-ins
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </CardContent>
                  </button>
                  {isExpanded && (
                    <CardContent className="pt-0 pb-4">
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart
                          data={[...employee.checkins]
                            .reverse()
                            .map((c) => ({
                              date: new Date(c.date).toLocaleDateString(
                                "en-US",
                                { month: "short", day: "numeric" }
                              ),
                              energy: c.energyLevel,
                              stress: c.stressLevel,
                              mood: c.mood,
                              balance: c.workLifeBalance,
                            }))}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            className="stroke-muted"
                          />
                          <XAxis
                            dataKey="date"
                            className="text-xs"
                            tick={{ fill: "currentColor" }}
                            tickLine={{ stroke: "currentColor" }}
                          />
                          <YAxis
                            domain={[0, 5]}
                            className="text-xs"
                            tick={{ fill: "currentColor" }}
                            tickLine={{ stroke: "currentColor" }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "hsl(var(--card))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: "8px",
                              color: "hsl(var(--card-foreground))",
                            }}
                          />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="energy"
                            stroke={CHART_COLORS[3]}
                            strokeWidth={2}
                            dot={{ r: 2 }}
                            name={t("energyLevel")}
                          />
                          <Line
                            type="monotone"
                            dataKey="stress"
                            stroke={CHART_COLORS[5]}
                            strokeWidth={2}
                            dot={{ r: 2 }}
                            name={t("stressLevel")}
                          />
                          <Line
                            type="monotone"
                            dataKey="mood"
                            stroke={CHART_COLORS[0]}
                            strokeWidth={2}
                            dot={{ r: 2 }}
                            name={t("mood")}
                          />
                          <Line
                            type="monotone"
                            dataKey="balance"
                            stroke={CHART_COLORS[1]}
                            strokeWidth={2}
                            dot={{ r: 2 }}
                            name={t("workLifeBalance")}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                      {/* Latest check-in details */}
                      {latestCheckin && latestCheckin.notes && (
                        <p className="mt-2 text-sm text-muted-foreground italic">
                          Latest note: {latestCheckin.notes}
                        </p>
                      )}
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
