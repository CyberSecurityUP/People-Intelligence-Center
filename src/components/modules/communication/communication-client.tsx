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
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Users,
  Calendar,
  CheckCircle,
  MessageSquare,
} from "lucide-react";
import { FeedbackForm } from "@/components/forms/feedback-form";
import { OneOnOneForm } from "@/components/forms/one-on-one-form";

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

const MOOD_EMOJIS: Record<number, string> = {
  1: "\u{1F61E}",
  2: "\u{1F610}",
  3: "\u{1F642}",
  4: "\u{1F60A}",
  5: "\u{1F929}",
};

interface CommunicationData {
  totalOneOnOnes: number;
  upcoming: number;
  completed: number;
  totalFeedback: number;
  meetingList: {
    id: string;
    employeeName: string;
    managerName: string;
    scheduledAt: string;
    duration: number;
    status: string;
    mood: number | null;
    topicCount: number;
  }[];
  feedbackList: {
    id: string;
    fromName: string;
    toName: string;
    type: string;
    content: string;
    createdAt: string;
  }[];
  moodTrend: { date: string; mood: number }[];
  employees: { id: string; name: string }[];
}

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case "SCHEDULED":
      return "default";
    case "COMPLETED":
      return "secondary";
    case "CANCELLED":
      return "destructive";
    default:
      return "outline";
  }
}

function getFeedbackTypeBadge(type: string) {
  switch (type) {
    case "PRAISE":
      return {
        className:
          "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
        key: "praise" as const,
      };
    case "CONSTRUCTIVE":
      return {
        className:
          "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
        key: "constructive" as const,
      };
    case "SUGGESTION":
      return {
        className:
          "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
        key: "suggestion" as const,
      };
    default:
      return {
        className:
          "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
        key: "praise" as const,
      };
  }
}

export function CommunicationClient({ data, role }: { data: CommunicationData; role: string }) {
  const t = useTranslations("communication");
  const tc = useTranslations("common");

  return (
    <div>
      <div className="flex items-start justify-between mb-0">
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
        <div className="flex items-center gap-2 shrink-0">
          <FeedbackForm employees={data.employees} />
          {(role === "ADMIN" || role === "HR_MANAGER" || role === "TEAM_LEADER") && (
            <OneOnOneForm employees={data.employees} />
          )}
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title={t("totalOneOnOnes")}
          value={data.totalOneOnOnes}
          icon={Users}
          iconColor="text-indigo-600 dark:text-indigo-400"
        />
        <StatCard
          title={t("upcoming")}
          value={data.upcoming}
          icon={Calendar}
          iconColor="text-cyan-600 dark:text-cyan-400"
          subtitle={t("scheduled").toLowerCase()}
        />
        <StatCard
          title={t("completedMeetings")}
          value={data.completed}
          icon={CheckCircle}
          iconColor="text-green-600 dark:text-green-400"
        />
        <StatCard
          title={t("totalFeedback")}
          value={data.totalFeedback}
          icon={MessageSquare}
          iconColor="text-purple-600 dark:text-purple-400"
        />
      </div>

      {/* One-on-One Meetings Table */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("oneOnOnes")}</CardTitle>
        </CardHeader>
        <CardContent>
          {data.meetingList.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tc("employee")}</TableHead>
                  <TableHead>{tc("manager")}</TableHead>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("duration")}</TableHead>
                  <TableHead>{tc("status")}</TableHead>
                  <TableHead>{t("topics")}</TableHead>
                  <TableHead>{t("mood")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.meetingList.map((meeting) => (
                  <TableRow key={meeting.id}>
                    <TableCell className="font-medium">
                      {meeting.employeeName}
                    </TableCell>
                    <TableCell>{meeting.managerName}</TableCell>
                    <TableCell>
                      {new Date(meeting.scheduledAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {meeting.duration} {t("minutes")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(meeting.status)}>
                        {meeting.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{meeting.topicCount}</TableCell>
                    <TableCell className="text-lg">
                      {meeting.status === "COMPLETED" && meeting.mood
                        ? MOOD_EMOJIS[meeting.mood] || "-"
                        : "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              {t("noMeetings")}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feedback Wall + Mood Trend */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Feedback Wall */}
        <Card>
          <CardHeader>
            <CardTitle>{t("feedbackWall")}</CardTitle>
          </CardHeader>
          <CardContent>
            {data.feedbackList.length > 0 ? (
              <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                {data.feedbackList.map((feedback) => {
                  const typeBadge = getFeedbackTypeBadge(feedback.type);
                  return (
                    <Card
                      key={feedback.id}
                      className="border shadow-none"
                    >
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="space-y-0.5">
                            <p className="text-sm font-semibold">
                              {feedback.fromName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t("to").toLowerCase()} {feedback.toName}
                            </p>
                          </div>
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${typeBadge.className}`}
                          >
                            {t(typeBadge.key)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-3">
                          {feedback.content}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(feedback.createdAt).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                {t("noFeedback")}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Team Mood Trend */}
        <Card>
          <CardHeader>
            <CardTitle>{t("moodTrend")}</CardTitle>
          </CardHeader>
          <CardContent>
            {data.moodTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={data.moodTrend}>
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
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                    formatter={(value) => [
                      `${value} ${MOOD_EMOJIS[Math.round(Number(value))] || ""}`,
                      t("mood"),
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="mood"
                    stroke={CHART_COLORS[3]}
                    strokeWidth={2}
                    dot={{ fill: CHART_COLORS[3], r: 4 }}
                    activeDot={{ r: 6 }}
                    name={t("mood")}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[400px] text-muted-foreground">
                {tc("noResults")}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
