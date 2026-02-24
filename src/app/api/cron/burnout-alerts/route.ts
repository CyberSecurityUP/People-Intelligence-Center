import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCronAuth } from "../utils";
import { notify } from "@/lib/notifications";
import { burnoutAlertTemplate } from "@/lib/notifications/templates";

export async function POST(request: NextRequest) {
  const authError = verifyCronAuth(request);
  if (authError) return authError;

  // Find teams where 3+ members have recent high burnout risk
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const recentCheckins = await prisma.wellbeingCheckin.findMany({
    where: {
      date: { gte: sevenDaysAgo },
      burnoutRiskScore: { gte: 0.6 },
    },
    include: {
      employee: {
        include: {
          team: true,
          manager: { include: { user: true } },
        },
      },
    },
  });

  // Group by team
  const teamRisks = new Map<string, { teamName: string; employees: string[]; managerId: string | null }>();
  for (const checkin of recentCheckins) {
    const teamId = checkin.employee.teamId;
    if (!teamId) continue;

    const existing = teamRisks.get(teamId) || {
      teamName: checkin.employee.team?.name || "Unknown",
      employees: [],
      managerId: checkin.employee.managerId,
    };

    if (!existing.employees.includes(`${checkin.employee.firstName} ${checkin.employee.lastName}`)) {
      existing.employees.push(`${checkin.employee.firstName} ${checkin.employee.lastName}`);
    }
    teamRisks.set(teamId, existing);
  }

  let sent = 0;

  // Alert for teams with 3+ high-risk members
  for (const [, team] of teamRisks) {
    if (team.employees.length < 3) continue;

    const content = burnoutAlertTemplate({
      employeeName: `Team ${team.teamName} (${team.employees.length} members at risk)`,
      riskScore: 0.8,
      managerName: "Team Manager",
    });

    // Notify HR managers
    const hrManagers = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "HR_MANAGER"] } },
    });

    for (const hr of hrManagers) {
      await notify("burnout_alert", hr.id, hr.email, content);
      sent++;
    }
  }

  return NextResponse.json({ success: true, sent });
}
