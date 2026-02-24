"use client";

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
  ClipboardList,
  ShieldAlert,
  Star,
  UserCheck,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";

interface SuccessionCandidate {
  id: string;
  employeeName: string;
  department: string;
  readiness: string;
  ranking: number;
  developmentPlan: string | null;
}

interface SuccessionPlanData {
  id: string;
  positionTitle: string;
  department: string;
  priority: string;
  status: string;
  incumbentName: string | null;
  candidates: SuccessionCandidate[];
}

interface TalentData {
  id: string;
  employeeName: string;
  department: string;
  jobTitle: string;
  isHighPotential: boolean;
  readiness: string;
  strengths: string[];
  developmentAreas: string[];
}

interface SuccessionData {
  kpis: {
    totalPlans: number;
    criticalRoles: number;
    highPotentials: number;
    readyNow: number;
  };
  plans: SuccessionPlanData[];
  talents: TalentData[];
  readinessPipeline: {
    NOW: number;
    ONE_YEAR: number;
    TWO_PLUS_YEARS: number;
    NOT_READY: number;
  };
}

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  HIGH: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  MEDIUM: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  LOW: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

const READINESS_COLORS: Record<string, string> = {
  NOW: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  ONE_YEAR: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  TWO_PLUS_YEARS: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  NOT_READY: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const PIPELINE_COLORS = {
  NOW: "#10b981",
  ONE_YEAR: "#f59e0b",
  TWO_PLUS_YEARS: "#f97316",
  NOT_READY: "#ef4444",
};

export function SuccessionClient({ data, role }: { data: SuccessionData; role: string }) {
  const t = useTranslations("succession");
  const { kpis, plans, talents, readinessPipeline } = data;

  const readinessLabel = (readiness: string) => {
    switch (readiness) {
      case "NOW":
        return t("readyNow");
      case "ONE_YEAR":
        return t("readyOneYear");
      case "TWO_PLUS_YEARS":
        return t("readyTwoPlus");
      case "NOT_READY":
        return t("notReady");
      default:
        return readiness;
    }
  };

  const pipelineData = [
    {
      name: "Pipeline",
      [t("readyNow")]: readinessPipeline.NOW,
      [t("readyOneYear")]: readinessPipeline.ONE_YEAR,
      [t("readyTwoPlus")]: readinessPipeline.TWO_PLUS_YEARS,
      [t("notReady")]: readinessPipeline.NOT_READY,
    },
  ];

  const highPotentialTalents = talents.filter((t) => t.isHighPotential);

  return (
    <div>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title={t("plans")}
          value={kpis.totalPlans}
          icon={ClipboardList}
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title={t("criticalRoles")}
          value={kpis.criticalRoles}
          icon={ShieldAlert}
          iconColor="text-red-600 dark:text-red-400"
        />
        <StatCard
          title={t("highPotentials")}
          value={kpis.highPotentials}
          icon={Star}
          iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          title={t("readyNow")}
          value={kpis.readyNow}
          icon={UserCheck}
          iconColor="text-green-600 dark:text-green-400"
        />
      </div>

      {/* Succession Plans */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("plans")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {plans.map((plan) => (
              <Card key={plan.id} className="border">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-base">
                        {plan.positionTitle}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {plan.department}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge
                        className={PRIORITY_COLORS[plan.priority] || ""}
                        variant="outline"
                      >
                        {plan.priority}
                      </Badge>
                      <Badge variant="secondary">{plan.status}</Badge>
                    </div>
                  </div>

                  {plan.incumbentName && (
                    <p className="text-sm mb-3">
                      <span className="text-muted-foreground">Incumbent: </span>
                      <span className="font-medium">{plan.incumbentName}</span>
                    </p>
                  )}

                  {plan.candidates.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">
                        {t("candidates")} ({plan.candidates.length})
                      </p>
                      <div className="space-y-2">
                        {plan.candidates.map((candidate) => (
                          <div
                            key={candidate.id}
                            className="flex items-center gap-3 rounded-md border p-2 bg-muted/30"
                          >
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                              {candidate.ranking}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {candidate.employeeName}
                              </p>
                              {candidate.developmentPlan && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {candidate.developmentPlan}
                                </p>
                              )}
                            </div>
                            <Badge
                              className={
                                READINESS_COLORS[candidate.readiness] || ""
                              }
                              variant="outline"
                            >
                              {readinessLabel(candidate.readiness)}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Talent Pool Table */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("talentPool")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Job Title</TableHead>
                <TableHead>Readiness</TableHead>
                <TableHead>Strengths</TableHead>
                <TableHead>Development Areas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {highPotentialTalents.map((talent) => (
                <TableRow key={talent.id}>
                  <TableCell className="font-medium">
                    {talent.employeeName}
                  </TableCell>
                  <TableCell>{talent.department}</TableCell>
                  <TableCell>{talent.jobTitle}</TableCell>
                  <TableCell>
                    <Badge
                      className={READINESS_COLORS[talent.readiness] || ""}
                      variant="outline"
                    >
                      {readinessLabel(talent.readiness)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {talent.strengths.map((s, i) => (
                        <Badge
                          key={i}
                          variant="secondary"
                          className="text-xs"
                        >
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {talent.developmentAreas.map((d, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {d}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Readiness Pipeline */}
      <Card>
        <CardHeader>
          <CardTitle>{t("coverage")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={pipelineData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                type="number"
                className="text-xs"
                tick={{ fill: "currentColor" }}
                tickLine={{ stroke: "currentColor" }}
              />
              <YAxis
                dataKey="name"
                type="category"
                width={60}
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
              <Bar
                dataKey={t("readyNow")}
                stackId="a"
                fill={PIPELINE_COLORS.NOW}
                radius={[4, 0, 0, 4]}
              />
              <Bar
                dataKey={t("readyOneYear")}
                stackId="a"
                fill={PIPELINE_COLORS.ONE_YEAR}
              />
              <Bar
                dataKey={t("readyTwoPlus")}
                stackId="a"
                fill={PIPELINE_COLORS.TWO_PLUS_YEARS}
              />
              <Bar
                dataKey={t("notReady")}
                stackId="a"
                fill={PIPELINE_COLORS.NOT_READY}
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
