import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { EngagementClient } from "@/components/modules/engagement/engagement-client";
import { requireModuleAccess } from "@/lib/auth-utils";
import { getDataScope, type DataScope } from "@/lib/data-scope";

async function getEngagementData(scope: DataScope) {
  // Surveys, snapshots, eNPS, and department data are company-wide metrics.
  // Survey responses are scoped for EMPLOYEE/TEAM_LEADER roles.
  const responsesInclude = scope.employeeIds !== null
    ? { where: { employeeId: { in: scope.employeeIds } } }
    : true;

  const [surveys, snapshots, enpsAnswers, departments, employees] =
    await Promise.all([
      prisma.survey.findMany({
        include: {
          responses: responsesInclude,
          questions: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.analyticsSnapshot.findMany({
        orderBy: { date: "asc" },
      }),
      prisma.surveyAnswer.findMany({
        where: { question: { type: "ENPS" } },
      }),
      prisma.department.findMany({
        include: { employees: { include: { surveyResponses: true } } },
      }),
      prisma.employee.count({ where: { status: "ACTIVE" } }),
    ]);

  // Calculate eNPS
  const enpsValues = enpsAnswers
    .map((a) => parseInt(a.value, 10))
    .filter((v) => !isNaN(v));
  const totalEnps = enpsValues.length;
  const promoters = enpsValues.filter((v) => v >= 9).length;
  const passives = enpsValues.filter((v) => v >= 7 && v <= 8).length;
  const detractors = enpsValues.filter((v) => v <= 6).length;
  const enpsScore =
    totalEnps > 0
      ? Math.round(((promoters - detractors) / totalEnps) * 100)
      : 0;

  // Calculate response rate
  const totalResponses = surveys.reduce(
    (acc, s) => acc + s.responses.length,
    0
  );
  const responseRate =
    employees > 0 ? Math.round((totalResponses / employees) * 100) : 0;

  // Active surveys count
  const activeSurveys = surveys.filter((s) => s.status === "ACTIVE").length;

  // Latest engagement score
  const latestSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;
  const engagementScore = latestSnapshot?.engagementScore ?? 0;

  // Engagement trend data
  const engagementTrend = snapshots
    .filter((s) => s.engagementScore !== null)
    .map((s) => ({
      date: s.date.toISOString().slice(0, 7),
      score: s.engagementScore ?? 0,
    }));

  // Survey list data
  const surveyList = surveys.map((s) => ({
    id: s.id,
    title: s.title,
    type: s.type,
    status: s.status,
    responseCount: s.responses.length,
    questionCount: s.questions.length,
    isAnonymous: s.isAnonymous,
    createdAt: s.createdAt.toISOString(),
  }));

  // Department engagement comparison
  // Parse departmentBreakdown from latest snapshot for department-level data
  const departmentEngagement = departments.map((dept) => {
    const deptResponseCount = dept.employees.reduce(
      (acc, emp) => acc + emp.surveyResponses.length,
      0
    );
    const deptEmployeeCount = dept.employees.length;
    return {
      department: dept.name,
      engagement: deptEmployeeCount > 0
        ? Math.round((deptResponseCount / deptEmployeeCount) * 100)
        : 0,
    };
  });

  return {
    enpsScore,
    promoters,
    passives,
    detractors,
    totalEnps,
    responseRate,
    activeSurveys,
    engagementScore,
    engagementTrend,
    surveyList,
    departmentEngagement,
  };
}

export default async function EngagementPage() {
  const ctx = await requireModuleAccess("engagement");
  const scope = await getDataScope(ctx);
  const t = await getTranslations("engagement");
  const data = await getEngagementData(scope);

  return <EngagementClient data={data} role={ctx.role} />;
}
