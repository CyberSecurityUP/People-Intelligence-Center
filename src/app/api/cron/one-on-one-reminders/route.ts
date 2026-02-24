import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCronAuth } from "../utils";
import { notify } from "@/lib/notifications";
import { oneOnOneReminderTemplate } from "@/lib/notifications/templates";

export async function POST(request: NextRequest) {
  const authError = verifyCronAuth(request);
  if (authError) return authError;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const startOfTomorrow = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());
  const endOfTomorrow = new Date(startOfTomorrow.getTime() + 24 * 60 * 60 * 1000);

  // Find 1-on-1s scheduled for tomorrow
  const meetings = await prisma.oneOnOne.findMany({
    where: {
      status: "SCHEDULED",
      scheduledAt: {
        gte: startOfTomorrow,
        lt: endOfTomorrow,
      },
    },
    include: {
      manager: { include: { user: true } },
      employee: { include: { user: true } },
    },
  });

  let sent = 0;

  for (const meeting of meetings) {
    const scheduledAt = meeting.scheduledAt.toLocaleString();

    // Notify manager
    if (meeting.manager.user) {
      const content = oneOnOneReminderTemplate({
        withName: `${meeting.employee.firstName} ${meeting.employee.lastName}`,
        scheduledAt,
      });
      await notify("one_on_one_reminder", meeting.manager.user.id, meeting.manager.email, content);
      sent++;
    }

    // Notify employee
    if (meeting.employee.user) {
      const content = oneOnOneReminderTemplate({
        withName: `${meeting.manager.firstName} ${meeting.manager.lastName}`,
        scheduledAt,
      });
      await notify("one_on_one_reminder", meeting.employee.user.id, meeting.employee.email, content);
      sent++;
    }
  }

  return NextResponse.json({ success: true, sent });
}
