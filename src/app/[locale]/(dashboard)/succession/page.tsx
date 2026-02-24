import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { SuccessionClient } from "@/components/modules/succession/succession-client";
import { requireModuleAccess } from "@/lib/auth-utils";

async function getSuccessionData() {
  const [plans, talents, departments] = await Promise.all([
    prisma.successionPlan.findMany({
      include: {
        candidates: {
          include: { employee: { include: { department: true } } },
          orderBy: { ranking: "asc" },
        },
      },
      orderBy: { priority: "asc" },
    }),
    prisma.talentAssessment.findMany({
      include: { employee: { include: { department: true } } },
      orderBy: { assessedAt: "desc" },
    }),
    prisma.department.findMany(),
  ]);

  // Resolve incumbent names for each plan
  const incumbentIds = plans
    .map((p) => p.incumbentId)
    .filter((id): id is string => id !== null);

  const incumbents =
    incumbentIds.length > 0
      ? await prisma.employee.findMany({
          where: { id: { in: incumbentIds } },
        })
      : [];

  const incumbentMap: Record<string, string> = {};
  incumbents.forEach((emp) => {
    incumbentMap[emp.id] = `${emp.firstName} ${emp.lastName}`;
  });

  // Build department name map
  const deptMap: Record<string, string> = {};
  departments.forEach((d) => {
    deptMap[d.id] = d.name;
  });

  // KPIs
  const totalPlans = plans.length;
  const criticalRoles = plans.filter((p) => p.priority === "CRITICAL").length;
  const highPotentials = talents.filter((t) => t.isHighPotential).length;
  const readyNow = talents.filter((t) => t.readiness === "NOW").length;

  // Serialize plans for client
  const serializedPlans = plans.map((plan) => ({
    id: plan.id,
    positionTitle: plan.positionTitle,
    department: deptMap[plan.departmentId] || plan.departmentId,
    priority: plan.priority,
    status: plan.status,
    incumbentName: plan.incumbentId
      ? incumbentMap[plan.incumbentId] || "Unknown"
      : null,
    candidates: plan.candidates.map((c) => ({
      id: c.id,
      employeeName: `${c.employee.firstName} ${c.employee.lastName}`,
      department: c.employee.department.name,
      readiness: c.readiness,
      ranking: c.ranking,
      developmentPlan: c.developmentPlan,
    })),
  }));

  // Serialize talent pool
  const serializedTalents = talents.map((t) => {
    let strengths: string[] = [];
    let developmentAreas: string[] = [];
    try {
      strengths = t.strengths ? JSON.parse(t.strengths) : [];
    } catch {
      strengths = t.strengths ? [t.strengths] : [];
    }
    try {
      developmentAreas = t.developmentAreas
        ? JSON.parse(t.developmentAreas)
        : [];
    } catch {
      developmentAreas = t.developmentAreas ? [t.developmentAreas] : [];
    }

    return {
      id: t.id,
      employeeName: `${t.employee.firstName} ${t.employee.lastName}`,
      department: t.employee.department.name,
      jobTitle: t.employee.jobTitle,
      isHighPotential: t.isHighPotential,
      readiness: t.readiness,
      strengths,
      developmentAreas,
    };
  });

  // Readiness pipeline data
  const readinessCounts = {
    NOW: 0,
    ONE_YEAR: 0,
    TWO_PLUS_YEARS: 0,
    NOT_READY: 0,
  };
  talents.forEach((t) => {
    if (t.readiness in readinessCounts) {
      readinessCounts[t.readiness as keyof typeof readinessCounts]++;
    }
  });

  return {
    kpis: {
      totalPlans,
      criticalRoles,
      highPotentials,
      readyNow,
    },
    plans: serializedPlans,
    talents: serializedTalents,
    readinessPipeline: readinessCounts,
  };
}

export default async function SuccessionPage() {
  const ctx = await requireModuleAccess("succession");
  const t = await getTranslations("succession");
  const data = await getSuccessionData();

  return <SuccessionClient data={data} role={ctx.role} />;
}
