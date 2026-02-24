import { prisma } from "@/lib/prisma";
import { notify } from ".";
import {
  burnoutAlertTemplate,
  feedbackReceivedTemplate,
} from "./templates";

/**
 * Triggered when a wellbeing check-in has high burnout risk.
 * Notifies the employee's manager and HR managers.
 */
export async function triggerBurnoutAlert(employeeId: string, riskScore: number) {
  if (riskScore < 0.7) return;

  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    include: {
      manager: { include: { user: true } },
      user: true,
    },
  });

  if (!employee) return;

  const content = burnoutAlertTemplate({
    employeeName: `${employee.firstName} ${employee.lastName}`,
    riskScore,
    managerName: employee.manager
      ? `${employee.manager.firstName} ${employee.manager.lastName}`
      : "N/A",
  });

  // Notify manager
  if (employee.manager?.user) {
    await notify(
      "burnout_alert",
      employee.manager.user.id,
      employee.manager.email,
      content
    );
  }

  // Notify all HR managers
  const hrManagers = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "HR_MANAGER"] } },
    include: { employee: true },
  });

  for (const hr of hrManagers) {
    await notify("burnout_alert", hr.id, hr.email, content);
  }
}

/**
 * Triggered when feedback is created.
 * Notifies the recipient.
 */
export async function triggerFeedbackReceived(
  fromId: string,
  toId: string,
  feedbackType: string
) {
  const [from, to] = await Promise.all([
    prisma.employee.findUnique({
      where: { id: fromId },
    }),
    prisma.employee.findUnique({
      where: { id: toId },
      include: { user: true },
    }),
  ]);

  if (!from || !to || !to.user) return;

  const content = feedbackReceivedTemplate({
    fromName: `${from.firstName} ${from.lastName}`,
    toName: `${to.firstName} ${to.lastName}`,
    type: feedbackType,
  });

  await notify("feedback_received", to.user.id, to.email, content);
}
