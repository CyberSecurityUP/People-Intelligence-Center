import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { AnalyticsClient } from "@/components/modules/analytics/analytics-client";
import { requireModuleAccess } from "@/lib/auth-utils";

async function getAnalyticsData() {
  const [snapshots, departments, employees] = await Promise.all([
    prisma.analyticsSnapshot.findMany({ orderBy: { date: "asc" } }),
    prisma.department.findMany({
      include: { employees: { where: { status: "ACTIVE" } } },
    }),
    prisma.employee.findMany({ where: { status: "ACTIVE" } }),
  ]);

  const latestSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;
  const previousSnapshot = snapshots.length > 1 ? snapshots[snapshots.length - 2] : null;

  // Calculate current month new hires and terminations
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const newHiresThisMonth = employees.filter(
    (e) => new Date(e.hireDate) >= startOfMonth
  ).length;

  const terminatedThisMonth = await prisma.employee.count({
    where: {
      status: "TERMINATED",
      terminationDate: { gte: startOfMonth },
    },
  });

  // Calculate average salary
  const salaries = employees
    .map((e) => e.salary)
    .filter((s): s is number => s !== null && s !== undefined);
  const avgSalary =
    salaries.length > 0
      ? salaries.reduce((sum, s) => sum + s, 0) / salaries.length
      : 0;

  // Calculate growth rate
  const growthRate =
    previousSnapshot && previousSnapshot.totalHeadcount > 0
      ? ((latestSnapshot!.totalHeadcount - previousSnapshot.totalHeadcount) /
          previousSnapshot.totalHeadcount) *
        100
      : 0;

  // Headcount trend data from snapshots
  const headcountTrend = snapshots.map((s) => ({
    date: new Date(s.date).toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
    }),
    headcount: s.totalHeadcount,
    active: s.activeEmployees,
    newHires: s.newHires,
    terminations: s.terminations,
  }));

  // Department breakdown
  const departmentBreakdown = departments.map((d) => ({
    name: d.name,
    count: d.employees.length,
  }));

  // Tenure distribution
  const tenureBuckets = { "<1yr": 0, "1-2yr": 0, "2-3yr": 0, "3+yr": 0 };
  employees.forEach((e) => {
    const tenureYears =
      (now.getTime() - new Date(e.hireDate).getTime()) /
      (365.25 * 24 * 60 * 60 * 1000);
    if (tenureYears < 1) tenureBuckets["<1yr"]++;
    else if (tenureYears < 2) tenureBuckets["1-2yr"]++;
    else if (tenureYears < 3) tenureBuckets["2-3yr"]++;
    else tenureBuckets["3+yr"]++;
  });

  const tenureDistribution = Object.entries(tenureBuckets).map(
    ([range, count]) => ({ range, count })
  );

  // Level distribution
  const levelCounts: Record<string, number> = {};
  employees.forEach((e) => {
    const level = e.level || "Unknown";
    levelCounts[level] = (levelCounts[level] || 0) + 1;
  });

  const levelDistribution = Object.entries(levelCounts)
    .map(([level, count]) => ({ level, count }))
    .sort((a, b) => b.count - a.count);

  return {
    kpis: {
      totalHeadcount: latestSnapshot?.totalHeadcount ?? employees.length,
      activeEmployees: latestSnapshot?.activeEmployees ?? employees.length,
      newHires: latestSnapshot?.newHires ?? newHiresThisMonth,
      terminations: latestSnapshot?.terminations ?? terminatedThisMonth,
      avgSalary: latestSnapshot?.avgSalary ?? avgSalary,
      growthRate,
    },
    headcountTrend,
    departmentBreakdown,
    tenureDistribution,
    levelDistribution,
  };
}

export default async function AnalyticsPage() {
  const ctx = await requireModuleAccess("analytics");
  const t = await getTranslations("analytics");
  const data = await getAnalyticsData();

  return <AnalyticsClient data={data} role={ctx.role} />;
}
