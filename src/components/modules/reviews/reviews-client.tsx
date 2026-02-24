"use client";

import { useTranslations } from "next-intl";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  RefreshCw,
  ClipboardCheck,
  CheckCircle2,
  Star,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Cell,
} from "recharts";
import { ReviewCycleForm } from "@/components/forms/review-cycle-form";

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

interface ReviewsData {
  kpis: {
    activeCycles: number;
    pendingReviews: number;
    completedReviews: number;
    avgRating: number;
  };
  cycles: {
    id: string;
    name: string;
    type: string;
    status: string;
    startDate: string;
    endDate: string;
    totalReviews: number;
    completedReviews: number;
  }[];
  reviewsByRelationship: {
    relationship: string;
    count: number;
  }[];
  competencyRatings: {
    competency: string;
    rating: number;
    fullMark: number;
  }[];
  recentReviews: {
    id: string;
    revieweeName: string;
    reviewerName: string;
    relationship: string;
    rating: number;
    status: string;
  }[];
}

function getTypeBadgeVariant(type: string): "default" | "secondary" | "outline" {
  switch (type) {
    case "360":
      return "default";
    case "ANNUAL":
      return "secondary";
    case "SEMI_ANNUAL":
      return "outline";
    case "QUARTERLY":
      return "outline";
    default:
      return "secondary";
  }
}

function getStatusBadgeColor(status: string): string {
  switch (status) {
    case "DRAFT":
      return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300";
    case "CALIBRATION":
      return "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300";
    case "COMPLETED":
      return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
    case "PENDING":
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
    default:
      return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
  }
}

function getRelationshipLabel(
  relationship: string,
  t: ReturnType<typeof useTranslations>
): string {
  switch (relationship) {
    case "SELF":
      return t("selfReview");
    case "MANAGER":
      return t("managerReview");
    case "PEER":
      return t("peerReview");
    case "DIRECT_REPORT":
      return t("directReportReview");
    default:
      return relationship;
  }
}

function StarRating({ rating }: { rating: number }) {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(
        <Star
          key={i}
          className="h-4 w-4 fill-amber-400 text-amber-400"
        />
      );
    } else if (i === fullStars && hasHalf) {
      stars.push(
        <div key={i} className="relative">
          <Star className="h-4 w-4 text-muted-foreground/30" />
          <div className="absolute inset-0 overflow-hidden w-1/2">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>
        </div>
      );
    } else {
      stars.push(
        <Star
          key={i}
          className="h-4 w-4 text-muted-foreground/30"
        />
      );
    }
  }

  return (
    <div className="flex items-center gap-0.5">
      {stars}
      <span className="ml-1 text-sm text-muted-foreground">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

export function ReviewsClient({ data, role }: { data: ReviewsData; role: string }) {
  const t = useTranslations("reviews");
  const { kpis, cycles, reviewsByRelationship, competencyRatings, recentReviews } =
    data;

  const relationshipChartData = reviewsByRelationship.map((item) => ({
    ...item,
    label: getRelationshipLabel(item.relationship, t),
  }));

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div>
      <div className="flex items-start justify-between mb-0">
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
        {(role === "ADMIN" || role === "HR_MANAGER") && <ReviewCycleForm />}
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title={t("activeCycles")}
          value={kpis.activeCycles}
          icon={RefreshCw}
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title={t("pendingReviews")}
          value={kpis.pendingReviews}
          icon={ClipboardCheck}
          iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          title={t("completedReviews")}
          value={kpis.completedReviews}
          icon={CheckCircle2}
          iconColor="text-green-600 dark:text-green-400"
        />
        <StatCard
          title={t("avgRating")}
          value={kpis.avgRating > 0 ? kpis.avgRating.toFixed(1) : "N/A"}
          icon={Star}
          iconColor="text-purple-600 dark:text-purple-400"
          subtitle={kpis.avgRating > 0 ? "/ 5.0" : undefined}
        />
      </div>

      {/* Review Cycles List */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("cycles")}</CardTitle>
        </CardHeader>
        <CardContent>
          {cycles.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t("noCycles")}</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cycles.map((cycle) => {
                const completionPct =
                  cycle.totalReviews > 0
                    ? Math.round(
                        (cycle.completedReviews / cycle.totalReviews) * 100
                      )
                    : 0;

                return (
                  <Card key={cycle.id} className="border shadow-none">
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-sm leading-tight">
                          {cycle.name}
                        </h3>
                        <Badge variant={getTypeBadgeVariant(cycle.type)}>
                          {cycle.type.replace("_", " ")}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mb-3">
                        <Badge
                          variant="outline"
                          className={getStatusBadgeColor(cycle.status)}
                        >
                          {cycle.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        {formatDate(cycle.startDate)} -{" "}
                        {formatDate(cycle.endDate)}
                      </p>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{t("completion")}</span>
                          <span>
                            {cycle.completedReviews}/{cycle.totalReviews} (
                            {completionPct}%)
                          </span>
                        </div>
                        <Progress value={completionPct} />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Charts Row: Reviews by Relationship + Competency Radar */}
      <div className="grid gap-6 lg:grid-cols-2 mb-6">
        {/* Reviews by Relationship - Horizontal Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("reviewsByRelationship")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={relationshipChartData} layout="vertical">
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-muted"
                />
                <XAxis
                  type="number"
                  className="text-xs"
                  tick={{ fill: "currentColor" }}
                  tickLine={{ stroke: "currentColor" }}
                />
                <YAxis
                  dataKey="label"
                  type="category"
                  width={100}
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
                  {relationshipChartData.map((_, index) => (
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

        {/* Competency Ratings Radar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("competencyRatings")}</CardTitle>
          </CardHeader>
          <CardContent>
            {competencyRatings.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                {t("noReviews")}
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart
                  cx="50%"
                  cy="50%"
                  outerRadius="70%"
                  data={competencyRatings}
                >
                  <PolarGrid className="stroke-muted" />
                  <PolarAngleAxis
                    dataKey="competency"
                    className="text-xs"
                    tick={{ fill: "currentColor", fontSize: 11 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 5]}
                    className="text-xs"
                    tick={{ fill: "currentColor", fontSize: 10 }}
                  />
                  <Radar
                    name={t("rating")}
                    dataKey="rating"
                    stroke={CHART_COLORS[0]}
                    fill={CHART_COLORS[0]}
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--card-foreground))",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Reviews Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("recentReviews")}</CardTitle>
        </CardHeader>
        <CardContent>
          {recentReviews.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t("noReviews")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("reviewee")}</TableHead>
                  <TableHead>{t("reviewer")}</TableHead>
                  <TableHead>{t("relationship")}</TableHead>
                  <TableHead>{t("rating")}</TableHead>
                  <TableHead className="text-right">
                    {t("overallRating")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentReviews.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell className="font-medium">
                      {review.revieweeName}
                    </TableCell>
                    <TableCell>{review.reviewerName}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          review.relationship === "SELF"
                            ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"
                            : review.relationship === "MANAGER"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                              : review.relationship === "PEER"
                                ? "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300"
                                : "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300"
                        }
                      >
                        {getRelationshipLabel(review.relationship, t)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <StarRating rating={review.rating} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant="outline"
                        className={getStatusBadgeColor(review.status)}
                      >
                        {review.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
