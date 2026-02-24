import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { PerformanceClient } from "@/components/modules/performance/performance-client";
import { requireModuleAccess } from "@/lib/auth-utils";
import { getDataScope, scopeEmployeeFilter, type DataScope } from "@/lib/data-scope";

async function getPerformanceData(scope: DataScope) {
  const employeeFilter = scopeEmployeeFilter(scope);

  const [objectives, nineBoxData] = await Promise.all([
    prisma.objective.findMany({
      where: { ...employeeFilter },
      include: {
        employee: true,
        keyResults: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.nineBoxPosition.findMany({
      where: { ...employeeFilter },
      include: {
        employee: true,
      },
    }),
  ]);

  // KPIs
  const totalOKRs = objectives.length;
  const avgProgress =
    totalOKRs > 0
      ? Math.round(
          objectives.reduce((sum, obj) => sum + obj.progress, 0) / totalOKRs
        )
      : 0;
  const onTrack = objectives.filter((o) => o.status === "ON_TRACK").length;
  const atRisk = objectives.filter((o) => o.status === "AT_RISK").length;

  // Serialize objectives for the client
  const serializedObjectives = objectives.map((obj) => ({
    id: obj.id,
    title: obj.title,
    description: obj.description,
    ownerName: `${obj.employee.firstName} ${obj.employee.lastName}`,
    type: obj.type,
    status: obj.status,
    progress: obj.progress,
    startDate: obj.startDate.toISOString(),
    dueDate: obj.dueDate.toISOString(),
    keyResults: obj.keyResults.map((kr) => ({
      id: kr.id,
      title: kr.title,
      metricType: kr.metricType,
      currentValue: kr.currentValue,
      targetValue: kr.targetValue,
      unit: kr.unit,
      progress: kr.progress,
    })),
  }));

  // 9-Box grid data
  const serializedNineBox = nineBoxData.map((nb) => ({
    id: nb.id,
    employeeId: nb.employeeId,
    firstName: nb.employee.firstName,
    lastName: nb.employee.lastName,
    avatarUrl: nb.employee.avatarUrl,
    jobTitle: nb.employee.jobTitle,
    performance: nb.performance,
    potential: nb.potential,
  }));

  // OKR status distribution for pie chart
  const statusCounts: Record<string, number> = {};
  objectives.forEach((obj) => {
    statusCounts[obj.status] = (statusCounts[obj.status] || 0) + 1;
  });
  const statusDistribution = Object.entries(statusCounts).map(
    ([status, count]) => ({ status, count })
  );

  return {
    kpis: {
      totalOKRs,
      avgProgress,
      onTrack,
      atRisk,
    },
    objectives: serializedObjectives,
    nineBoxData: serializedNineBox,
    statusDistribution,
  };
}

export default async function PerformancePage() {
  const ctx = await requireModuleAccess("performance");
  const scope = await getDataScope(ctx);
  const t = await getTranslations("performance");
  const data = await getPerformanceData(scope);

  return <PerformanceClient data={data} role={ctx.role} />;
}
