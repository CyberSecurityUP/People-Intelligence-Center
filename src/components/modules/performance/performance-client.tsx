"use client";

import { useTranslations } from "next-intl";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { OKRForm } from "@/components/forms/okr-form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  Target,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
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

interface KeyResult {
  id: string;
  title: string;
  metricType: string;
  currentValue: number;
  targetValue: number;
  unit: string | null;
  progress: number;
}

interface Objective {
  id: string;
  title: string;
  description: string | null;
  ownerName: string;
  type: string;
  status: string;
  progress: number;
  startDate: string;
  dueDate: string;
  keyResults: KeyResult[];
}

interface NineBoxEmployee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  jobTitle: string;
  performance: number;
  potential: number;
}

interface PerformanceData {
  kpis: {
    totalOKRs: number;
    avgProgress: number;
    onTrack: number;
    atRisk: number;
  };
  objectives: Objective[];
  nineBoxData: NineBoxEmployee[];
  statusDistribution: {
    status: string;
    count: number;
  }[];
}

function getStatusColor(status: string): string {
  switch (status) {
    case "ON_TRACK":
      return "bg-green-500";
    case "AT_RISK":
      return "bg-yellow-500";
    case "BEHIND":
      return "bg-red-500";
    case "COMPLETED":
      return "bg-blue-500";
    default:
      return "bg-gray-500";
  }
}

function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case "ON_TRACK":
      return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
    case "AT_RISK":
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
    case "BEHIND":
      return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
    case "COMPLETED":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300";
    default:
      return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
  }
}

function getTypeBadgeStyle(type: string): string {
  switch (type) {
    case "INDIVIDUAL":
      return "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300";
    case "TEAM":
      return "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300";
    case "COMPANY":
      return "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300";
    default:
      return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
  }
}

function getStatusLabel(
  status: string,
  t: ReturnType<typeof useTranslations>
): string {
  switch (status) {
    case "ON_TRACK":
      return t("onTrack");
    case "AT_RISK":
      return t("atRisk");
    case "BEHIND":
      return t("behind");
    case "COMPLETED":
      return t("completed");
    default:
      return status;
  }
}

function getTypeLabel(
  type: string,
  t: ReturnType<typeof useTranslations>
): string {
  switch (type) {
    case "INDIVIDUAL":
      return t("individual");
    case "TEAM":
      return t("teamGoal");
    case "COMPANY":
      return t("company");
    default:
      return type;
  }
}

function getStatusChartColor(status: string): string {
  switch (status) {
    case "ON_TRACK":
      return "#10b981";
    case "AT_RISK":
      return "#f59e0b";
    case "BEHIND":
      return "#ef4444";
    case "COMPLETED":
      return "#6366f1";
    default:
      return "#94a3b8";
  }
}

// 9-Box grid cell configuration
// Grid: rows are potential (top=3 High, middle=2 Medium, bottom=1 Low)
//        cols are performance (left=1 Low, middle=2 Medium, right=3 High)
const NINE_BOX_CELLS = [
  // Row 1 (top): High Potential
  { row: 1, col: 1, performance: 1, potential: 3, color: "bg-amber-100 dark:bg-amber-900/40", border: "border-amber-300 dark:border-amber-700" },
  { row: 1, col: 2, performance: 2, potential: 3, color: "bg-emerald-100 dark:bg-emerald-900/40", border: "border-emerald-300 dark:border-emerald-700" },
  { row: 1, col: 3, performance: 3, potential: 3, color: "bg-emerald-200 dark:bg-emerald-900/60", border: "border-emerald-400 dark:border-emerald-600" },
  // Row 2 (middle): Medium Potential
  { row: 2, col: 1, performance: 1, potential: 2, color: "bg-red-100 dark:bg-red-900/40", border: "border-red-300 dark:border-red-700" },
  { row: 2, col: 2, performance: 2, potential: 2, color: "bg-amber-100 dark:bg-amber-900/40", border: "border-amber-300 dark:border-amber-700" },
  { row: 2, col: 3, performance: 3, potential: 2, color: "bg-emerald-100 dark:bg-emerald-900/40", border: "border-emerald-300 dark:border-emerald-700" },
  // Row 3 (bottom): Low Potential
  { row: 3, col: 1, performance: 1, potential: 1, color: "bg-red-200 dark:bg-red-900/60", border: "border-red-400 dark:border-red-600" },
  { row: 3, col: 2, performance: 2, potential: 1, color: "bg-red-100 dark:bg-red-900/40", border: "border-red-300 dark:border-red-700" },
  { row: 3, col: 3, performance: 3, potential: 1, color: "bg-amber-100 dark:bg-amber-900/40", border: "border-amber-300 dark:border-amber-700" },
];

function mapToGridPosition(value: number): number {
  if (value <= 1.66) return 1;
  if (value <= 2.33) return 2;
  return 3;
}

function NineBoxGrid({
  data,
  t,
}: {
  data: NineBoxEmployee[];
  t: ReturnType<typeof useTranslations>;
}) {
  // Map employees to grid cells
  const employeesByCell: Record<string, NineBoxEmployee[]> = {};
  data.forEach((emp) => {
    const perfCell = mapToGridPosition(emp.performance);
    const potCell = mapToGridPosition(emp.potential);
    const key = `${perfCell}-${potCell}`;
    if (!employeesByCell[key]) {
      employeesByCell[key] = [];
    }
    employeesByCell[key].push(emp);
  });

  return (
    <div className="relative">
      {/* Y-axis label */}
      <div className="absolute -left-8 top-1/2 -translate-y-1/2 -rotate-90 text-xs font-medium text-muted-foreground whitespace-nowrap">
        {t("potential")}
      </div>

      <div className="ml-4">
        {/* Y-axis tick labels */}
        <div className="grid grid-cols-[40px_1fr] gap-0">
          <div className="flex flex-col justify-between py-1">
            <span className="text-xs text-muted-foreground text-right pr-2">
              {t("highPotential")}
            </span>
            <span className="text-xs text-muted-foreground text-right pr-2">
              {t("mediumPerformance")}
            </span>
            <span className="text-xs text-muted-foreground text-right pr-2">
              {t("lowPerformance")}
            </span>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-3 grid-rows-3 gap-1">
            {NINE_BOX_CELLS.map((cell) => {
              const key = `${cell.performance}-${cell.potential}`;
              const employees = employeesByCell[key] || [];

              return (
                <div
                  key={key}
                  className={`${cell.color} ${cell.border} border rounded-lg p-2 min-h-[100px] flex flex-wrap gap-1 items-start content-start`}
                >
                  {employees.map((emp) => (
                    <Avatar key={emp.id} size="sm">
                      {emp.avatarUrl ? (
                        <AvatarImage src={emp.avatarUrl} alt={`${emp.firstName} ${emp.lastName}`} />
                      ) : null}
                      <AvatarFallback>
                        {emp.firstName[0]}
                        {emp.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                  {employees.length === 0 && (
                    <span className="text-xs text-muted-foreground/50 w-full text-center mt-8">
                      --
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* X-axis tick labels */}
        <div className="grid grid-cols-[40px_1fr] gap-0 mt-1">
          <div />
          <div className="grid grid-cols-3 gap-1">
            <span className="text-xs text-muted-foreground text-center">
              {t("lowPerformance")}
            </span>
            <span className="text-xs text-muted-foreground text-center">
              {t("mediumPerformance")}
            </span>
            <span className="text-xs text-muted-foreground text-center">
              {t("highPerformance")}
            </span>
          </div>
        </div>

        {/* X-axis label */}
        <div className="text-center mt-2">
          <span className="text-xs font-medium text-muted-foreground">
            {t("performance")}
          </span>
        </div>
      </div>
    </div>
  );
}

export function PerformanceClient({ data, role }: { data: PerformanceData; role: string }) {
  const t = useTranslations("performance");
  const { kpis, objectives, nineBoxData, statusDistribution } = data;

  const pieData = statusDistribution.map((item) => ({
    ...item,
    label: getStatusLabel(item.status, t),
    color: getStatusChartColor(item.status),
  }));

  return (
    <div>
      <div className="flex items-start justify-between mb-0">
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
        <OKRForm />
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title={t("totalOKRs")}
          value={kpis.totalOKRs}
          icon={Target}
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title={t("avgProgress")}
          value={`${kpis.avgProgress}%`}
          icon={TrendingUp}
          iconColor="text-purple-600 dark:text-purple-400"
        />
        <StatCard
          title={t("onTrack")}
          value={kpis.onTrack}
          icon={CheckCircle2}
          iconColor="text-green-600 dark:text-green-400"
        />
        <StatCard
          title={t("atRisk")}
          value={kpis.atRisk}
          icon={AlertTriangle}
          iconColor="text-amber-600 dark:text-amber-400"
        />
      </div>

      {/* OKR Progress List */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("okrProgress")}</CardTitle>
        </CardHeader>
        <CardContent>
          {objectives.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              {t("noObjectives")}
            </p>
          ) : (
            <div className="space-y-4">
              {objectives.map((obj) => (
                <Card key={obj.id} className="border shadow-none">
                  <CardContent className="pt-4">
                    <div className="flex flex-col gap-3">
                      {/* Objective header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm leading-tight">
                            {obj.title}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {obj.ownerName}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge
                            variant="outline"
                            className={getTypeBadgeStyle(obj.type)}
                          >
                            {getTypeLabel(obj.type, t)}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={getStatusBadgeStyle(obj.status)}
                          >
                            {getStatusLabel(obj.status, t)}
                          </Badge>
                        </div>
                      </div>

                      {/* Objective progress bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{t("objectives")}</span>
                          <span>{Math.round(obj.progress)}%</span>
                        </div>
                        <div className="relative h-2 w-full overflow-hidden rounded-full bg-primary/20">
                          <div
                            className={`h-full rounded-full transition-all ${getStatusColor(obj.status)}`}
                            style={{
                              width: `${Math.min(100, Math.round(obj.progress))}%`,
                            }}
                          />
                        </div>
                      </div>

                      {/* Key Results */}
                      {obj.keyResults.length > 0 && (
                        <div className="ml-4 space-y-2 border-l-2 border-muted pl-4">
                          <p className="text-xs font-medium text-muted-foreground">
                            {t("keyResults")}
                          </p>
                          {obj.keyResults.map((kr) => (
                            <div key={kr.id} className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="text-foreground truncate pr-2">
                                  {kr.title}
                                </span>
                                <span className="text-muted-foreground shrink-0">
                                  {kr.currentValue}/{kr.targetValue}
                                  {kr.unit ? ` ${kr.unit}` : ""} (
                                  {Math.round(kr.progress)}%)
                                </span>
                              </div>
                              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-primary/20">
                                <div
                                  className="h-full rounded-full bg-indigo-500 transition-all"
                                  style={{
                                    width: `${Math.min(100, Math.round(kr.progress))}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 9-Box Grid + OKR Status Distribution */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 9-Box Grid */}
        <Card>
          <CardHeader>
            <CardTitle>{t("nineBox")}</CardTitle>
          </CardHeader>
          <CardContent>
            <NineBoxGrid data={nineBoxData} t={t} />
          </CardContent>
        </Card>

        {/* OKR Status Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("statusDistribution")}</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                {t("noObjectives")}
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={pieData}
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
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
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
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
