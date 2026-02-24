"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  TrendingDown,
  Clock,
  AlertTriangle,
  UserMinus,
  ArrowUpDown,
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

const RISK_LEVEL_COLORS: Record<string, string> = {
  LOW: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  MEDIUM:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  HIGH: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  CRITICAL: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

interface FlightRiskRow {
  id: string;
  employeeName: string;
  department: string;
  jobTitle: string;
  riskScore: number;
  riskLevel: string;
  factors: string[];
  recommendation: string;
}

interface TurnoverData {
  kpis: {
    turnoverRate: number;
    avgTenure: number;
    flightRisks: number;
    voluntaryRate: number;
  };
  monthlyTrend: {
    date: string;
    turnoverRate: number;
    terminations: number;
  }[];
  exitReasons: {
    type: string;
    count: number;
  }[];
  turnoverByDepartment: {
    department: string;
    count: number;
  }[];
  flightRiskTable: FlightRiskRow[];
}

type SortField = "riskScore" | "employeeName" | "department" | "riskLevel";
type SortDirection = "asc" | "desc";

export function TurnoverClient({ data, role }: { data: TurnoverData; role: string }) {
  const t = useTranslations("turnover");
  const tc = useTranslations("common");
  const {
    kpis,
    monthlyTrend,
    exitReasons,
    turnoverByDepartment,
    flightRiskTable,
  } = data;

  const [sortField, setSortField] = useState<SortField>("riskScore");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const riskLevelOrder: Record<string, number> = {
    LOW: 0,
    MEDIUM: 1,
    HIGH: 2,
    CRITICAL: 3,
  };

  const sortedRisks = useMemo(() => {
    return [...flightRiskTable].sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "riskScore":
          comparison = a.riskScore - b.riskScore;
          break;
        case "employeeName":
          comparison = a.employeeName.localeCompare(b.employeeName);
          break;
        case "department":
          comparison = a.department.localeCompare(b.department);
          break;
        case "riskLevel":
          comparison =
            (riskLevelOrder[a.riskLevel] ?? 0) -
            (riskLevelOrder[b.riskLevel] ?? 0);
          break;
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [flightRiskTable, sortField, sortDirection]);

  const exitReasonLabels: Record<string, string> = {
    VOLUNTARY: t("voluntary"),
    INVOLUNTARY: t("involuntary"),
    RETIREMENT: t("retirement"),
    TRANSFER: t("transfer"),
  };

  const translatedExitReasons = exitReasons.map((er) => ({
    ...er,
    label: exitReasonLabels[er.type] || er.type,
  }));

  const riskLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      LOW: t("low"),
      MEDIUM: t("medium"),
      HIGH: t("high"),
      CRITICAL: t("critical"),
    };
    return labels[level] || level;
  };

  const SortableHeader = ({
    field,
    children,
  }: {
    field: SortField;
    children: React.ReactNode;
  }) => (
    <TableHead
      className="cursor-pointer select-none hover:bg-muted/50"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
      </div>
    </TableHead>
  );

  return (
    <div>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title={t("turnoverRate")}
          value={`${kpis.turnoverRate.toFixed(1)}%`}
          icon={TrendingDown}
          iconColor="text-orange-600 dark:text-orange-400"
        />
        <StatCard
          title={t("avgTenure")}
          value={`${kpis.avgTenure.toFixed(1)}`}
          subtitle="years"
          icon={Clock}
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title={t("flightRisks")}
          value={kpis.flightRisks}
          subtitle={`${t("high")} + ${t("critical")}`}
          icon={AlertTriangle}
          iconColor="text-red-600 dark:text-red-400"
        />
        <StatCard
          title={t("voluntaryRate")}
          value={`${kpis.voluntaryRate}%`}
          icon={UserMinus}
          iconColor="text-purple-600 dark:text-purple-400"
        />
      </div>

      {/* Monthly Turnover Trend */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("monthlyTrend")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={monthlyTrend}>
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
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--card-foreground))",
                }}
                formatter={(value) => [`${Number(value).toFixed(1)}%`, t("turnoverRate")]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="turnoverRate"
                stroke={CHART_COLORS[5]}
                strokeWidth={2}
                dot={{ r: 3 }}
                name={t("turnoverRate")}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Exit Reasons Pie + Turnover by Department Bar */}
      <div className="grid gap-6 lg:grid-cols-2 mb-6">
        {/* Exit Reasons Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("exitReasons")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={translatedExitReasons}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="count"
                  nameKey="label"
                  label={({ name, percent }: { name?: string; percent?: number }) =>
                    `${name ?? ""} ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {translatedExitReasons.map((_, index) => (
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

        {/* Turnover by Department Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("byDepartment")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={turnoverByDepartment} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  type="number"
                  className="text-xs"
                  tick={{ fill: "currentColor" }}
                  tickLine={{ stroke: "currentColor" }}
                />
                <YAxis
                  dataKey="department"
                  type="category"
                  width={120}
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
                  {turnoverByDepartment.map((_, index) => (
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

      {/* Flight Risk Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("flightRiskTable")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <SortableHeader field="employeeName">
                  {tc("employee")}
                </SortableHeader>
                <SortableHeader field="department">
                  {tc("department")}
                </SortableHeader>
                <SortableHeader field="riskScore">
                  {t("riskScore")}
                </SortableHeader>
                <SortableHeader field="riskLevel">
                  {t("riskLevel")}
                </SortableHeader>
                <TableHead>{t("factors")}</TableHead>
                <TableHead>{t("recommendation")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedRisks.map((risk) => (
                <TableRow key={risk.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{risk.employeeName}</div>
                      <div className="text-xs text-muted-foreground">
                        {risk.jobTitle}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{risk.department}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-16 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.min(risk.riskScore * 100, 100)}%`,
                            backgroundColor:
                              risk.riskScore >= 0.8
                                ? "#ef4444"
                                : risk.riskScore >= 0.6
                                  ? "#f97316"
                                  : risk.riskScore >= 0.4
                                    ? "#f59e0b"
                                    : "#10b981",
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium">
                        {(risk.riskScore * 100).toFixed(0)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={RISK_LEVEL_COLORS[risk.riskLevel] || ""}
                    >
                      {riskLevelLabel(risk.riskLevel)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {risk.factors.map((factor, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {factor}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="max-w-xs text-sm text-muted-foreground truncate">
                      {risk.recommendation}
                    </p>
                  </TableCell>
                </TableRow>
              ))}
              {sortedRisks.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No flight risk data available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
