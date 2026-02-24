import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { CommunicationClient } from "@/components/modules/communication/communication-client";
import { requireModuleAccess } from "@/lib/auth-utils";
import { getDataScope, type DataScope } from "@/lib/data-scope";

async function getCommunicationData(scope: DataScope) {
  // Build OneOnOne where clause: if scoped, filter where managerId OR employeeId is in scope
  const oneOnOneWhere =
    scope.employeeIds !== null
      ? {
          OR: [
            { managerId: { in: scope.employeeIds } },
            { employeeId: { in: scope.employeeIds } },
          ],
        }
      : {};

  // Build Feedback where clause: always isPublic, and if scoped, filter where fromId OR toId is in scope
  const feedbackWhere =
    scope.employeeIds !== null
      ? {
          AND: [
            { isPublic: true },
            {
              OR: [
                { fromId: { in: scope.employeeIds } },
                { toId: { in: scope.employeeIds } },
              ],
            },
          ],
        }
      : { isPublic: true };

  const [oneOnOnes, feedbacks] = await Promise.all([
    prisma.oneOnOne.findMany({
      where: oneOnOneWhere,
      include: { manager: true, employee: true, topics: true },
      orderBy: { scheduledAt: "desc" },
    }),
    prisma.feedback.findMany({
      where: feedbackWhere,
      include: { from: true, to: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // Get employees for form selects
  const employees = await prisma.employee.findMany({
    where: { status: "ACTIVE" },
    select: { id: true, firstName: true, lastName: true },
    orderBy: { firstName: "asc" },
  });

  // KPI calculations
  const totalOneOnOnes = oneOnOnes.length;
  const upcoming = oneOnOnes.filter((o) => o.status === "SCHEDULED").length;
  const completed = oneOnOnes.filter((o) => o.status === "COMPLETED").length;
  const totalFeedback = feedbacks.length;

  // One-on-One meeting list
  const meetingList = oneOnOnes.map((o) => ({
    id: o.id,
    employeeName: `${o.employee.firstName} ${o.employee.lastName}`,
    managerName: `${o.manager.firstName} ${o.manager.lastName}`,
    scheduledAt: o.scheduledAt.toISOString(),
    duration: o.duration,
    status: o.status,
    mood: o.mood,
    topicCount: o.topics.length,
  }));

  // Feedback wall data
  const feedbackList = feedbacks.map((f) => ({
    id: f.id,
    fromName: `${f.from.firstName} ${f.from.lastName}`,
    toName: `${f.to.firstName} ${f.to.lastName}`,
    type: f.type,
    content: f.content,
    createdAt: f.createdAt.toISOString(),
  }));

  // Team mood trend - group completed 1-on-1s with mood by month
  const moodByMonth: Record<string, { total: number; count: number }> = {};
  oneOnOnes
    .filter((o) => o.status === "COMPLETED" && o.mood !== null)
    .forEach((o) => {
      const month = o.scheduledAt.toISOString().slice(0, 7);
      if (!moodByMonth[month]) {
        moodByMonth[month] = { total: 0, count: 0 };
      }
      moodByMonth[month].total += o.mood!;
      moodByMonth[month].count += 1;
    });

  const moodTrend = Object.entries(moodByMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, { total, count }]) => ({
      date,
      mood: Math.round((total / count) * 10) / 10,
    }));

  return {
    totalOneOnOnes,
    upcoming,
    completed,
    totalFeedback,
    meetingList,
    feedbackList,
    moodTrend,
    employees: employees.map((e) => ({
      id: e.id,
      name: `${e.firstName} ${e.lastName}`,
    })),
  };
}

export default async function CommunicationPage() {
  const t = await getTranslations("communication");
  const ctx = await requireModuleAccess("communication");
  const scope = await getDataScope(ctx);
  const data = await getCommunicationData(scope);

  return <CommunicationClient data={data} role={ctx.role} />;
}
