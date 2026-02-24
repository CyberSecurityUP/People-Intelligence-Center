import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { TrainingClient } from "@/components/modules/training/training-client";
import { requireModuleAccess } from "@/lib/auth-utils";
import { getDataScope, scopeEmployeeFilter } from "@/lib/data-scope";

async function getTrainingData(employeeFilter: Record<string, unknown>) {
  const [trainings, enrollments] = await Promise.all([
    // Training catalog is company-wide (no filter)
    prisma.training.findMany({
      include: { enrollments: { include: { employee: true } } },
    }),
    // TrainingEnrollment: filter by scope
    prisma.trainingEnrollment.findMany({
      where: employeeFilter,
      include: { training: true, employee: true },
      orderBy: { enrolledAt: "desc" },
    }),
  ]);

  // KPI calculations
  const totalTrainings = trainings.length;
  const totalEnrolled = enrollments.length;
  const completedEnrollments = enrollments.filter(
    (e) => e.status === "COMPLETED"
  );
  const completionRate =
    totalEnrolled > 0
      ? Math.round((completedEnrollments.length / totalEnrolled) * 100)
      : 0;

  const scoresWithValues = completedEnrollments.filter(
    (e) => e.score !== null && e.score !== undefined
  );
  const avgScore =
    scoresWithValues.length > 0
      ? scoresWithValues.reduce((sum, e) => sum + (e.score ?? 0), 0) /
        scoresWithValues.length
      : 0;

  // Training catalog data
  const catalog = trainings.map((training) => {
    const totalEnrollments = training.enrollments.length;
    const completed = training.enrollments.filter(
      (e) => e.status === "COMPLETED"
    ).length;
    const rate =
      totalEnrollments > 0 ? Math.round((completed / totalEnrollments) * 100) : 0;

    return {
      id: training.id,
      title: training.title,
      description: training.description,
      type: training.type,
      provider: training.provider,
      duration: training.duration,
      cost: training.cost,
      enrollmentCount: totalEnrollments,
      completionRate: rate,
    };
  });

  // Training ROI data: group completed enrollments by training,
  // compute average pre vs post skill levels
  const roiMap: Record<
    string,
    { trainingTitle: string; preLevels: number[]; postLevels: number[] }
  > = {};

  for (const e of completedEnrollments) {
    if (e.preSkillLevel !== null && e.postSkillLevel !== null) {
      if (!roiMap[e.trainingId]) {
        roiMap[e.trainingId] = {
          trainingTitle: e.training.title,
          preLevels: [],
          postLevels: [],
        };
      }
      roiMap[e.trainingId].preLevels.push(e.preSkillLevel!);
      roiMap[e.trainingId].postLevels.push(e.postSkillLevel!);
    }
  }

  const roiData = Object.values(roiMap).map((entry) => {
    const avgPre =
      entry.preLevels.reduce((s, v) => s + v, 0) / entry.preLevels.length;
    const avgPost =
      entry.postLevels.reduce((s, v) => s + v, 0) / entry.postLevels.length;
    return {
      training: entry.trainingTitle,
      preSkill: Number(avgPre.toFixed(1)),
      postSkill: Number(avgPost.toFixed(1)),
    };
  });

  // Enrollment status distribution
  const statusCounts: Record<string, number> = {
    ENROLLED: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    DROPPED: 0,
  };
  for (const e of enrollments) {
    if (statusCounts[e.status] !== undefined) {
      statusCounts[e.status]++;
    }
  }
  const statusDistribution = Object.entries(statusCounts).map(
    ([status, count]) => ({ status, count })
  );

  // Recent enrollments (top 20)
  const recentEnrollments = enrollments.slice(0, 20).map((e) => ({
    id: e.id,
    employeeName: `${e.employee.firstName} ${e.employee.lastName}`,
    trainingTitle: e.training.title,
    status: e.status,
    score: e.score,
    enrolledAt: e.enrolledAt.toISOString(),
  }));

  return {
    kpis: {
      totalTrainings,
      totalEnrolled,
      completionRate,
      avgScore: Number(avgScore.toFixed(1)),
    },
    catalog,
    roiData,
    statusDistribution,
    recentEnrollments,
  };
}

export default async function TrainingPage() {
  const t = await getTranslations("training");
  const ctx = await requireModuleAccess("training");
  const scope = await getDataScope(ctx);
  const employeeFilter = scopeEmployeeFilter(scope);
  const data = await getTrainingData(employeeFilter);

  const enrolledTrainingIds = ctx.employeeId
    ? (await prisma.trainingEnrollment.findMany({
        where: { employeeId: ctx.employeeId, status: "ENROLLED" },
        select: { trainingId: true },
      })).map(e => e.trainingId)
    : [];

  return <TrainingClient data={{ ...data, enrolledTrainingIds }} role={ctx.role} />;
}
