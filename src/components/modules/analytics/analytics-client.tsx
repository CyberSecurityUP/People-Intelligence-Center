"use client";

import { useTranslations } from "next-intl";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  UserCheck,
  UserPlus,
  UserMinus,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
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

interface AnalyticsData {
  kpis: {
    totalHeadcount: number;
    activeEmployees: number;
    newHires: number;
    terminations: number;
    avgSalary: number | null;
    growthRate: number;
  };
  headcountTrend: {
    date: string;
    headcount: number;
    active: number;
    newHires: number;
    terminations: number;
  }[];
  departmentBreakdown: {
    name: string;
    count: number;
  }[];
  tenureDistribution: {
    range: string;
    count: number;
  }[];
  levelDistribution: {
    level: string;
    count: number;
  }[];
}

export function AnalyticsClient({ data, role }: { data: AnalyticsData; role: string }) {
  const t = useTranslations("analytics");
  const { kpis, headcountTrend, departmentBreakdown, tenureDistribution, levelDistribution } = data;

  const formatSalary = (value: number | null) => {
    if (value === null || value === undefined) return "N/A";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-6">
        <StatCard
          title={t("headcount")}
          value={kpis.totalHeadcount}
          icon={Users}
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title={t("workforcePlanning")}
          value={kpis.activeEmployees}
          icon={UserCheck}
          iconColor="text-green-600 dark:text-green-400"
        />
        <StatCard
          title={t("newHires")}
          value={kpis.newHires}
          icon={UserPlus}
          iconColor="text-cyan-600 dark:text-cyan-400"
        />
        <StatCard
          title={t("terminations")}
          value={kpis.terminations}
          icon={UserMinus}
          iconColor="text-red-600 dark:text-red-400"
        />
        <StatCard
          title={t("salaryDistribution")}
          value={formatSalary(kpis.avgSalary)}
          icon={DollarSign}
          iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          title={t("growthRate")}
          value={`${kpis.growthRate >= 0 ? "+" : ""}${kpis.growthRate.toFixed(1)}%`}
          icon={TrendingUp}
          iconColor="text-purple-600 dark:text-purple-400"
        />
      </div>

      {/* Headcount Trend Chart */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("headcountTrend")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={headcountTrend}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                className="text-xs"
                tick={{ fill: "currentColor" }}
                tickLine={{ stroke: "currentColor" }}
              />
              <YAxis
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
                dataKey="headcount"
                stroke={CHART_COLORS[0]}
                strokeWidth={2}
                dot={{ r: 3 }}
                name={t("headcount")}
              />
              <Line
                type="monotone"
                dataKey="active"
                stroke={CHART_COLORS[3]}
                strokeWidth={2}
                dot={{ r: 3 }}
                name={t("workforcePlanning")}
              />
              <Line
                type="monotone"
                dataKey="newHires"
                stroke={CHART_COLORS[2]}
                strokeWidth={2}
                dot={{ r: 3 }}
                name={t("newHires")}
              />
              <Line
                type="monotone"
                dataKey="terminations"
                stroke={CHART_COLORS[5]}
                strokeWidth={2}
                dot={{ r: 3 }}
                name={t("terminations")}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Charts Grid - Department Pie + Tenure Bar + Level Bar */}
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {/* Department Breakdown Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("departmentOverview")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={departmentBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="count"
                  nameKey="name"
                  label={({ name, percent }: { name?: string; percent?: number }) =>
                    `${name ?? ""} ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {departmentBreakdown.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--card-foreground))",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Tenure Distribution Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("tenureDistribution")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tenureDistribution}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="range"
                  className="text-xs"
                  tick={{ fill: "currentColor" }}
                  tickLine={{ stroke: "currentColor" }}
                />
                <YAxis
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
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {tenureDistribution.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Level Distribution Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("levelDistribution")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={levelDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  type="number"
                  className="text-xs"
                  tick={{ fill: "currentColor" }}
                  tickLine={{ stroke: "currentColor" }}
                />
                <YAxis
                  dataKey="level"
                  type="category"
                  width={80}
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
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {levelDistribution.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
