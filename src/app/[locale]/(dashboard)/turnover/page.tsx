import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { TurnoverClient } from "@/components/modules/turnover/turnover-client";
import { requireModuleAccess } from "@/lib/auth-utils";

async function getTurnoverData() {
  const [risks, events, snapshots] = await Promise.all([
    prisma.turnoverRisk.findMany({
      include: { employee: { include: { department: true } } },
      orderBy: { riskScore: "desc" },
    }),
    prisma.turnoverEvent.findMany(),
    prisma.analyticsSnapshot.findMany({ orderBy: { date: "asc" } }),
  ]);

  const latestSnapshot =
    snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;

  // KPIs
  const turnoverRate = latestSnapshot?.turnoverRate ?? 0;
  const avgTenure = latestSnapshot?.avgTenure ?? 0;
  const flightRisksCount = risks.filter(
    (r) => r.riskLevel === "HIGH" || r.riskLevel === "CRITICAL"
  ).length;

  const voluntaryEvents = events.filter((e) => e.type === "VOLUNTARY").length;
  const voluntaryRate =
    events.length > 0
      ? Math.round((voluntaryEvents / events.length) * 100 * 10) / 10
      : 0;

  // Monthly turnover trend from snapshots
  const monthlyTrend = snapshots.map((s) => ({
    date: new Date(s.date).toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
    }),
    turnoverRate: s.turnoverRate,
    terminations: s.terminations,
  }));

  // Exit reasons from TurnoverEvent.type grouped
  const exitReasonCounts: Record<string, number> = {};
  events.forEach((e) => {
    exitReasonCounts[e.type] = (exitReasonCounts[e.type] || 0) + 1;
  });
  const exitReasons = Object.entries(exitReasonCounts).map(
    ([type, count]) => ({ type, count })
  );

  // Turnover by department
  const deptTurnover: Record<string, number> = {};
  events.forEach((e) => {
    deptTurnover[e.departmentId] = (deptTurnover[e.departmentId] || 0) + 1;
  });

  // Resolve department names
  const departmentIds = Object.keys(deptTurnover);
  const departments =
    departmentIds.length > 0
      ? await prisma.department.findMany({
          where: { id: { in: departmentIds } },
        })
      : [];
  const deptNameMap: Record<string, string> = {};
  departments.forEach((d) => {
    deptNameMap[d.id] = d.name;
  });

  const turnoverByDepartment = Object.entries(deptTurnover)
    .map(([deptId, count]) => ({
      department: deptNameMap[deptId] || deptId,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  // Flight risk table data
  const flightRiskTable = risks.map((r) => {
    let factors: string[] = [];
    try {
      factors = JSON.parse(r.factors);
    } catch {
      factors = [r.factors];
    }

    return {
      id: r.id,
      employeeName: `${r.employee.firstName} ${r.employee.lastName}`,
      department: r.employee.department.name,
      jobTitle: r.employee.jobTitle,
      riskScore: r.riskScore,
      riskLevel: r.riskLevel,
      factors,
      recommendation: r.recommendation ?? "",
    };
  });

  return {
    kpis: {
      turnoverRate,
      avgTenure,
      flightRisks: flightRisksCount,
      voluntaryRate,
    },
    monthlyTrend,
    exitReasons,
    turnoverByDepartment,
    flightRiskTable,
  };
}

export default async function TurnoverPage() {
  const ctx = await requireModuleAccess("turnover");
  const t = await getTranslations("turnover");
  const data = await getTurnoverData();

  return <TurnoverClient data={data} role={ctx.role} />;
}
