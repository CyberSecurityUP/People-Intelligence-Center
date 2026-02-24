import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { DashboardClient } from "@/components/modules/dashboard/dashboard-client";
import { requireAuth } from "@/lib/auth-utils";
import { getDataScope, scopeEmployeeFilter, scopeEmployeeIdFilter } from "@/lib/data-scope";
import type { DataScope } from "@/lib/data-scope";

async function getDashboardData(scope: DataScope) {
  const employeeFilter = scopeEmployeeFilter(scope);
  const employeeIdFilter = scopeEmployeeIdFilter(scope);

  // For oneOnOne, scope by managerId OR employeeId
  const oneOnOneWhere = scope.employeeIds === null
    ? { status: "SCHEDULED" as const }
    : {
        status: "SCHEDULED" as const,
        OR: [
          { managerId: { in: scope.employeeIds } },
          { employeeId: { in: scope.employeeIds } },
        ],
      };

  // For reviews, scope by revieweeId OR reviewerId
  const reviewWhere = scope.employeeIds === null
    ? { status: "PENDING" as const }
    : {
        status: "PENDING" as const,
        OR: [
          { revieweeId: { in: scope.employeeIds } },
          { reviewerId: { in: scope.employeeIds } },
        ],
      };

  // For feedback, scope by fromId OR toId
  const feedbackWhere = scope.employeeIds === null
    ? {}
    : {
        OR: [
          { fromId: { in: scope.employeeIds } },
          { toId: { in: scope.employeeIds } },
        ],
      };

  const [
    totalEmployees,
    activeEmployees,
    flightRisks,
    pendingReviews,
    upcomingOneOnOnes,
    recentFeedback,
    wellbeingAlerts,
    trainingEnrollments,
    completedTraining,
    latestSnapshot,
  ] = await Promise.all([
    prisma.employee.count({ where: { ...employeeIdFilter } }),
    prisma.employee.count({ where: { status: "ACTIVE", ...employeeIdFilter } }),
    prisma.turnoverRisk.count({ where: { riskLevel: { in: ["HIGH", "CRITICAL"] }, ...employeeFilter } }),
    prisma.review.count({ where: reviewWhere }),
    prisma.oneOnOne.count({ where: oneOnOneWhere }),
    prisma.feedback.count({ where: feedbackWhere }),
    prisma.wellbeingCheckin.count({
      where: { burnoutRiskScore: { gte: 0.7 }, ...employeeFilter },
    }),
    prisma.trainingEnrollment.count({ where: { ...employeeFilter } }),
    prisma.trainingEnrollment.count({ where: { status: "COMPLETED", ...employeeFilter } }),
    prisma.analyticsSnapshot.findFirst({ orderBy: { date: "desc" } }),
  ]);

  return {
    totalEmployees,
    activeEmployees,
    flightRisks,
    pendingReviews,
    upcomingOneOnOnes,
    recentFeedback,
    wellbeingAlerts,
    trainingCompletion: trainingEnrollments > 0
      ? Math.round((completedTraining / trainingEnrollments) * 100)
      : 0,
    turnoverRate: latestSnapshot?.turnoverRate ?? 0,
    engagementScore: latestSnapshot?.engagementScore ?? 0,
    avgTenure: latestSnapshot?.avgTenure ?? 0,
  };
}

export default async function DashboardPage() {
  const ctx = await requireAuth();
  const scope = await getDataScope(ctx);
  const t = await getTranslations("dashboard");
  const data = await getDashboardData(scope);

  return <DashboardClient data={data} role={ctx.role} />;
}
