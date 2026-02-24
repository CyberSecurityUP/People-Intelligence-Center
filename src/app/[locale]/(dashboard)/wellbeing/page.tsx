import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { WellbeingClient } from "@/components/modules/wellbeing/wellbeing-client";
import { requireModuleAccess } from "@/lib/auth-utils";
import { getDataScope, scopeEmployeeFilter } from "@/lib/data-scope";

async function getWellbeingData(scopeFilter: Record<string, unknown>) {
  const checkins = await prisma.wellbeingCheckin.findMany({
    where: scopeFilter,
    include: { employee: true },
    orderBy: { date: "desc" },
  });

  // KPIs
  const totalCheckins = checkins.length;

  const avgEnergy =
    checkins.length > 0
      ? Math.round(
          (checkins.reduce((sum, c) => sum + c.energyLevel, 0) /
            checkins.length) *
            10
        ) / 10
      : 0;

  // Count unique employees with high burnout risk (most recent check-in)
  const employeeBurnoutMap = new Map<string, number>();
  checkins.forEach((c) => {
    if (!employeeBurnoutMap.has(c.employeeId) && c.burnoutRiskScore !== null) {
      employeeBurnoutMap.set(c.employeeId, c.burnoutRiskScore);
    }
  });
  const highBurnoutCount = Array.from(employeeBurnoutMap.values()).filter(
    (score) => score >= 0.7
  ).length;

  const avgWorkLifeBalance =
    checkins.length > 0
      ? Math.round(
          (checkins.reduce((sum, c) => sum + c.workLifeBalance, 0) /
            checkins.length) *
            10
        ) / 10
      : 0;

  // Most recent check-in per employee (for scatter and heatmap)
  const latestCheckinMap = new Map<
    string,
    {
      employeeId: string;
      employeeName: string;
      energyLevel: number;
      stressLevel: number;
      workloadRating: number;
      workLifeBalance: number;
      mood: number;
      burnoutRiskScore: number | null;
      date: string;
    }
  >();

  checkins.forEach((c) => {
    if (!latestCheckinMap.has(c.employeeId)) {
      latestCheckinMap.set(c.employeeId, {
        employeeId: c.employeeId,
        employeeName: `${c.employee.firstName} ${c.employee.lastName}`,
        energyLevel: c.energyLevel,
        stressLevel: c.stressLevel,
        workloadRating: c.workloadRating,
        workLifeBalance: c.workLifeBalance,
        mood: c.mood,
        burnoutRiskScore: c.burnoutRiskScore,
        date: c.date.toISOString(),
      });
    }
  });

  const latestCheckins = Array.from(latestCheckinMap.values());

  // Scatter chart data: X=stressLevel, Y=energyLevel, colored by burnout risk
  const scatterData = latestCheckins.map((c) => ({
    x: c.stressLevel,
    y: c.energyLevel,
    name: c.employeeName,
    burnoutRisk: c.burnoutRiskScore ?? 0,
  }));

  // Wellbeing trend: aggregate by date (last 30 days)
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const recentCheckins = checkins.filter(
    (c) => new Date(c.date) >= thirtyDaysAgo
  );

  // Group by date
  const dateGroupMap = new Map<
    string,
    { energy: number[]; stress: number[]; mood: number[]; balance: number[] }
  >();

  recentCheckins.forEach((c) => {
    const dateKey = new Date(c.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    if (!dateGroupMap.has(dateKey)) {
      dateGroupMap.set(dateKey, {
        energy: [],
        stress: [],
        mood: [],
        balance: [],
      });
    }
    const group = dateGroupMap.get(dateKey)!;
    group.energy.push(c.energyLevel);
    group.stress.push(c.stressLevel);
    group.mood.push(c.mood);
    group.balance.push(c.workLifeBalance);
  });

  const avg = (arr: number[]) =>
    arr.length > 0
      ? Math.round((arr.reduce((s, v) => s + v, 0) / arr.length) * 10) / 10
      : 0;

  // Sort by original date order (chronological)
  const sortedRecentCheckins = recentCheckins
    .map((c) => ({
      date: new Date(c.date),
      dateKey: new Date(c.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  // Deduplicate dateKeys preserving order
  const seenKeys = new Set<string>();
  const orderedDateKeys: string[] = [];
  sortedRecentCheckins.forEach((entry) => {
    if (!seenKeys.has(entry.dateKey)) {
      seenKeys.add(entry.dateKey);
      orderedDateKeys.push(entry.dateKey);
    }
  });

  const trendData = orderedDateKeys.map((dateKey) => {
    const group = dateGroupMap.get(dateKey)!;
    return {
      date: dateKey,
      energy: avg(group.energy),
      stress: avg(group.stress),
      mood: avg(group.mood),
      balance: avg(group.balance),
    };
  });

  // Heatmap data: employees as rows, wellbeing dimensions as columns
  const heatmapData = latestCheckins.map((c) => ({
    employeeName: c.employeeName,
    energy: c.energyLevel,
    stress: c.stressLevel,
    workload: c.workloadRating,
    balance: c.workLifeBalance,
    mood: c.mood,
  }));

  // Individual check-in history grouped by employee
  const employeeCheckins = new Map<
    string,
    {
      employeeName: string;
      checkins: {
        date: string;
        energyLevel: number;
        stressLevel: number;
        workloadRating: number;
        workLifeBalance: number;
        mood: number;
        burnoutRiskScore: number | null;
        notes: string | null;
      }[];
    }
  >();

  checkins.forEach((c) => {
    if (!employeeCheckins.has(c.employeeId)) {
      employeeCheckins.set(c.employeeId, {
        employeeName: `${c.employee.firstName} ${c.employee.lastName}`,
        checkins: [],
      });
    }
    employeeCheckins.get(c.employeeId)!.checkins.push({
      date: c.date.toISOString(),
      energyLevel: c.energyLevel,
      stressLevel: c.stressLevel,
      workloadRating: c.workloadRating,
      workLifeBalance: c.workLifeBalance,
      mood: c.mood,
      burnoutRiskScore: c.burnoutRiskScore,
      notes: c.notes,
    });
  });

  const individualHistory = Array.from(employeeCheckins.values());

  return {
    kpis: {
      totalCheckins,
      avgEnergy,
      highBurnoutCount,
      avgWorkLifeBalance,
    },
    scatterData,
    trendData,
    heatmapData,
    individualHistory,
  };
}

export default async function WellbeingPage() {
  const ctx = await requireModuleAccess("wellbeing");
  const scope = await getDataScope(ctx);
  const scopeFilter = scopeEmployeeFilter(scope);
  const t = await getTranslations("wellbeing");
  const data = await getWellbeingData(scopeFilter);

  return <WellbeingClient data={data} role={ctx.role} />;
}
