import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCronAuth } from "../utils";
import { notify } from "@/lib/notifications";
import { surveyReminderTemplate } from "@/lib/notifications/templates";

export async function POST(request: NextRequest) {
  const authError = verifyCronAuth(request);
  if (authError) return authError;

  // Find active surveys with pending responses
  const activeSurveys = await prisma.survey.findMany({
    where: { status: "ACTIVE" },
    include: {
      responses: { select: { employeeId: true } },
    },
  });

  let sent = 0;

  for (const survey of activeSurveys) {
    const respondedIds = new Set(survey.responses.map((r) => r.employeeId).filter(Boolean));
    const daysLeft = survey.endDate
      ? Math.ceil((survey.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : 0;

    // Find employees who haven't responded
    const allEmployees = await prisma.employee.findMany({
      where: { status: "ACTIVE" },
      include: { user: true },
    });

    const content = surveyReminderTemplate({
      surveyTitle: survey.title,
      daysLeft,
    });

    for (const emp of allEmployees) {
      if (!respondedIds.has(emp.id) && emp.user) {
        await notify("survey_reminder", emp.user.id, emp.email, content);
        sent++;
      }
    }
  }

  return NextResponse.json({ success: true, sent });
}
