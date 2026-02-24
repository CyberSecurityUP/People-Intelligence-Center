"use client";

import { useTranslations } from "next-intl";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BookOpen,
  Users,
  CheckCircle2,
  Award,
  Clock,
  DollarSign,
} from "lucide-react";
import { TrainingEnrollButton } from "@/components/forms/training-enroll-button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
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

const TYPE_COLORS: Record<string, string> = {
  ONLINE: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  IN_PERSON:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  WORKSHOP:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  MENTORING:
    "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  CERTIFICATION:
    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const STATUS_COLORS: Record<string, string> = {
  ENROLLED:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  IN_PROGRESS:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  COMPLETED:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  DROPPED:
    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const PIE_STATUS_COLORS: Record<string, string> = {
  ENROLLED: "#6366f1",
  IN_PROGRESS: "#f59e0b",
  COMPLETED: "#10b981",
  DROPPED: "#ef4444",
};

interface CatalogItem {
  id: string;
  title: string;
  description: string | null;
  type: string;
  provider: string | null;
  duration: number;
  cost: number | null;
  enrollmentCount: number;
  completionRate: number;
}

interface ROIData {
  training: string;
  preSkill: number;
  postSkill: number;
}

interface StatusDistribution {
  status: string;
  count: number;
}

interface RecentEnrollment {
  id: string;
  employeeName: string;
  trainingTitle: string;
  status: string;
  score: number | null;
  enrolledAt: string;
}

interface TrainingData {
  kpis: {
    totalTrainings: number;
    totalEnrolled: number;
    completionRate: number;
    avgScore: number;
  };
  catalog: CatalogItem[];
  roiData: ROIData[];
  statusDistribution: StatusDistribution[];
  recentEnrollments: RecentEnrollment[];
  enrolledTrainingIds: string[];
}

function formatTypeLabel(type: string): string {
  return type.replace(/_/g, " ");
}

function formatCost(value: number | null): string {
  if (value === null || value === 0) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-popover text-popover-foreground border rounded-lg shadow-md p-3 text-sm">
      <p className="font-medium mb-1">{label}</p>
      {payload.map((entry: { name: string; value: number; color: string }, idx: number) => (
        <p key={idx} style={{ color: entry.color }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

export function TrainingClient({ data, role }: { data: TrainingData; role: string }) {
  const t = useTranslations("training");

  return (
    <div>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title={t("catalog")}
          value={data.kpis.totalTrainings}
          icon={BookOpen}
          iconColor="text-indigo-600 dark:text-indigo-400"
        />
        <StatCard
          title={t("enrolled")}
          value={data.kpis.totalEnrolled}
          icon={Users}
          iconColor="text-purple-600 dark:text-purple-400"
        />
        <StatCard
          title={t("completionRate")}
          value={`${data.kpis.completionRate}%`}
          icon={CheckCircle2}
          iconColor="text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          title={t("avgScore")}
          value={data.kpis.avgScore}
          icon={Award}
          iconColor="text-amber-600 dark:text-amber-400"
        />
      </div>

      {/* Training Catalog */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">{t("catalog")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.catalog.map((training) => (
            <Card key={training.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-tight">
                    {training.title}
                  </CardTitle>
                  <Badge
                    className={`shrink-0 text-[10px] px-2 py-0.5 ${
                      TYPE_COLORS[training.type] || ""
                    }`}
                  >
                    {formatTypeLabel(training.type)}
                  </Badge>
                </div>
                {training.provider && (
                  <CardDescription>{training.provider}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {training.duration} {t("hours")}
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3.5 w-3.5" />
                    {formatCost(training.cost)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {training.enrollmentCount}
                  </span>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">
                      {t("completionRate")}
                    </span>
                    <span className="text-xs font-medium">
                      {training.completionRate}%
                    </span>
                  </div>
                  <Progress value={training.completionRate} />
                </div>
                <TrainingEnrollButton
                  trainingId={training.id}
                  isEnrolled={data.enrolledTrainingIds.includes(training.id)}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        {/* Training ROI Chart */}
        {data.roiData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("roi")}</CardTitle>
              <CardDescription>{t("skillImprovement")}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={data.roiData}
                  margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                  />
                  <XAxis
                    dataKey="training"
                    tick={{
                      fontSize: 11,
                      fill: "hsl(var(--muted-foreground))",
                    }}
                    angle={-20}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: "hsl(var(--muted-foreground))",
                    }}
                    domain={[0, 5]}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="preSkill"
                    name="Pre-Training"
                    fill={CHART_COLORS[5]}
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="postSkill"
                    name="Post-Training"
                    fill={CHART_COLORS[3]}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Enrollment Status Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("enrolled")}</CardTitle>
            <CardDescription>Status Distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={data.statusDistribution.filter((s) => s.count > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={110}
                  paddingAngle={3}
                  dataKey="count"
                  nameKey="status"
                  label={({ name, value }: { name?: string; value?: number }) =>
                    `${formatStatusLabel(name ?? "")}: ${value ?? 0}`
                  }
                >
                  {data.statusDistribution
                    .filter((s) => s.count > 0)
                    .map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={PIE_STATUS_COLORS[entry.status] || CHART_COLORS[0]}
                      />
                    ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [
                    value,
                    formatStatusLabel(String(name)),
                  ]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "0.5rem",
                    color: "hsl(var(--popover-foreground))",
                  }}
                />
                <Legend
                  formatter={(value: string) => formatStatusLabel(value)}
                  wrapperStyle={{ fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Enrollments Table */}
      {data.recentEnrollments.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">{t("enrolled")}</h2>
          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Training</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Enrolled</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recentEnrollments.map((enrollment) => (
                    <TableRow key={enrollment.id}>
                      <TableCell className="font-medium">
                        {enrollment.employeeName}
                      </TableCell>
                      <TableCell>{enrollment.trainingTitle}</TableCell>
                      <TableCell>
                        <Badge
                          className={`text-[10px] ${
                            STATUS_COLORS[enrollment.status] || ""
                          }`}
                        >
                          {formatStatusLabel(enrollment.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {enrollment.score !== null
                          ? enrollment.score.toFixed(1)
                          : "-"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(enrollment.enrolledAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
