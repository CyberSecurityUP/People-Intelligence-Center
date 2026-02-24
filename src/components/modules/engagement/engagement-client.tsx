"use client";

import { useTranslations } from "next-intl";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Cell,
} from "recharts";
import {
  ThumbsUp,
  BarChart3,
  ClipboardList,
  Heart,
} from "lucide-react";
import { SurveyBuilderForm } from "@/components/forms/survey-builder-form";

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

interface EngagementData {
  enpsScore: number;
  promoters: number;
  passives: number;
  detractors: number;
  totalEnps: number;
  responseRate: number;
  activeSurveys: number;
  engagementScore: number;
  engagementTrend: { date: string; score: number }[];
  surveyList: {
    id: string;
    title: string;
    type: string;
    status: string;
    responseCount: number;
    questionCount: number;
    isAnonymous: boolean;
    createdAt: string;
  }[];
  departmentEngagement: { department: string; engagement: number }[];
}

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case "ACTIVE":
      return "default";
    case "CLOSED":
      return "secondary";
    case "DRAFT":
      return "outline";
    default:
      return "secondary";
  }
}

function getTypeBadgeColor(type: string) {
  switch (type) {
    case "ENGAGEMENT":
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300";
    case "ENPS":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300";
    case "PULSE":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300";
    case "CUSTOM":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
  }
}

export function EngagementClient({ data, role }: { data: EngagementData; role: string }) {
  const t = useTranslations("engagement");
  const tc = useTranslations("common");

  const promoterPct =
    data.totalEnps > 0
      ? Math.round((data.promoters / data.totalEnps) * 100)
      : 0;
  const passivePct =
    data.totalEnps > 0
      ? Math.round((data.passives / data.totalEnps) * 100)
      : 0;
  const detractorPct =
    data.totalEnps > 0
      ? Math.round((data.detractors / data.totalEnps) * 100)
      : 0;

  return (
    <div>
      <div className="flex items-start justify-between mb-0">
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
        {(role === "ADMIN" || role === "HR_MANAGER") && <SurveyBuilderForm />}
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title={t("eNPS")}
          value={data.enpsScore}
          icon={ThumbsUp}
          iconColor="text-indigo-600 dark:text-indigo-400"
          subtitle={`${data.totalEnps} ${t("responses").toLowerCase()}`}
        />
        <StatCard
          title={t("responseRate")}
          value={`${data.responseRate}%`}
          icon={BarChart3}
          iconColor="text-cyan-600 dark:text-cyan-400"
        />
        <StatCard
          title={t("activeSurveys")}
          value={data.activeSurveys}
          icon={ClipboardList}
          iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          title={t("engagementScore")}
          value={data.engagementScore ? data.engagementScore.toFixed(1) : "N/A"}
          icon={Heart}
          iconColor="text-pink-600 dark:text-pink-400"
        />
      </div>

      {/* eNPS Breakdown + Engagement Trend */}
      <div className="grid gap-6 lg:grid-cols-2 mb-6">
        {/* eNPS Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>{t("enpsBreakdown")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Promoters */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-green-700 dark:text-green-400">
                    {t("promoters")} (9-10)
                  </span>
                  <span className="text-muted-foreground">
                    {data.promoters} ({promoterPct}%)
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all duration-500"
                    style={{ width: `${promoterPct}%` }}
                  />
                </div>
              </div>

              {/* Passives */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-yellow-700 dark:text-yellow-400">
                    {t("passives")} (7-8)
                  </span>
                  <span className="text-muted-foreground">
                    {data.passives} ({passivePct}%)
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-yellow-500 transition-all duration-500"
                    style={{ width: `${passivePct}%` }}
                  />
                </div>
              </div>

              {/* Detractors */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-red-700 dark:text-red-400">
                    {t("detractors")} (0-6)
                  </span>
                  <span className="text-muted-foreground">
                    {data.detractors} ({detractorPct}%)
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-red-500 transition-all duration-500"
                    style={{ width: `${detractorPct}%` }}
                  />
                </div>
              </div>

              {/* eNPS Score Summary */}
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{t("eNPS")}</span>
                  <span className="text-2xl font-bold">{data.enpsScore}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Engagement Trend Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("engagementTrend")}</CardTitle>
          </CardHeader>
          <CardContent>
            {data.engagementTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={data.engagementTrend}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-muted"
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                    domain={[0, 100]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke={CHART_COLORS[0]}
                    strokeWidth={2}
                    dot={{ fill: CHART_COLORS[0], r: 4 }}
                    activeDot={{ r: 6 }}
                    name={t("score")}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[280px] text-muted-foreground">
                {tc("noResults")}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Surveys List */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("surveys")}</CardTitle>
        </CardHeader>
        <CardContent>
          {data.surveyList.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.surveyList.map((survey) => (
                <Card key={survey.id} className="border shadow-none">
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-sm leading-tight">
                        {survey.title}
                      </h3>
                      <Badge variant={getStatusBadgeVariant(survey.status)}>
                        {survey.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getTypeBadgeColor(survey.type)}`}
                      >
                        {survey.type}
                      </span>
                      {survey.isAnonymous && (
                        <span className="inline-flex items-center rounded-full bg-gray-100 dark:bg-gray-800 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-400">
                          {t("anonymous")}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {survey.responseCount} {t("responses").toLowerCase()}
                      </span>
                      <span>
                        {survey.questionCount} {t("questions").toLowerCase()}
                      </span>
                      <span>
                        {new Date(survey.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              {t("noSurveys")}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Department Engagement Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>{t("departmentComparison")}</CardTitle>
        </CardHeader>
        <CardContent>
          {data.departmentEngagement.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={data.departmentEngagement}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-muted"
                />
                <XAxis
                  dataKey="department"
                  tick={{ fontSize: 12 }}
                  className="text-muted-foreground"
                  angle={-20}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  className="text-muted-foreground"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--foreground))",
                  }}
                />
                <Bar
                  dataKey="engagement"
                  radius={[4, 4, 0, 0]}
                  name={t("engagementScore")}
                >
                  {data.departmentEngagement.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[320px] text-muted-foreground">
              {tc("noResults")}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
