"use client";

import { useTranslations } from "next-intl";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import {
  Users,
  UserCheck,
  TrendingDown,
  Heart,
  Clock,
  AlertTriangle,
  ClipboardCheck,
  MessageSquare,
  Flame,
  GraduationCap,
} from "lucide-react";

interface DashboardData {
  totalEmployees: number;
  activeEmployees: number;
  flightRisks: number;
  pendingReviews: number;
  upcomingOneOnOnes: number;
  recentFeedback: number;
  wellbeingAlerts: number;
  trainingCompletion: number;
  turnoverRate: number;
  engagementScore: number;
  avgTenure: number;
}

export function DashboardClient({ data, role }: { data: DashboardData; role: string }) {
  const t = useTranslations("dashboard");

  return (
    <div>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <StatCard
          title={t("totalEmployees")}
          value={data.totalEmployees}
          icon={Users}
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title={t("activeEmployees")}
          value={data.activeEmployees}
          icon={UserCheck}
          iconColor="text-green-600 dark:text-green-400"
        />
        <StatCard
          title={t("turnoverRate")}
          value={`${data.turnoverRate.toFixed(1)}%`}
          icon={TrendingDown}
          iconColor="text-orange-600 dark:text-orange-400"
          subtitle={t("thisMonth")}
        />
        <StatCard
          title={t("engagementScore")}
          value={data.engagementScore ? data.engagementScore.toFixed(1) : "N/A"}
          icon={Heart}
          iconColor="text-pink-600 dark:text-pink-400"
        />
        <StatCard
          title={t("avgTenure")}
          value={`${Math.round(data.avgTenure / 30)}`}
          subtitle={t("days")}
          icon={Clock}
          iconColor="text-purple-600 dark:text-purple-400"
        />
        <StatCard
          title={t("flightRisks")}
          value={data.flightRisks}
          subtitle={t("highRisk")}
          icon={AlertTriangle}
          iconColor="text-red-600 dark:text-red-400"
        />
        <StatCard
          title={t("pendingReviews")}
          value={data.pendingReviews}
          icon={ClipboardCheck}
          iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          title={t("upcomingOneOnOnes")}
          value={data.upcomingOneOnOnes}
          icon={MessageSquare}
          iconColor="text-teal-600 dark:text-teal-400"
        />
        <StatCard
          title={t("recentFeedback")}
          value={data.recentFeedback}
          icon={MessageSquare}
          iconColor="text-indigo-600 dark:text-indigo-400"
        />
        <StatCard
          title={t("burnoutAlerts")}
          value={data.wellbeingAlerts}
          icon={Flame}
          iconColor="text-red-600 dark:text-red-400"
        />
        <StatCard
          title={t("trainingCompletion")}
          value={`${data.trainingCompletion}%`}
          icon={GraduationCap}
          iconColor="text-emerald-600 dark:text-emerald-400"
        />
      </div>
    </div>
  );
}
