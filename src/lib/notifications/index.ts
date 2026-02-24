import { prisma } from "@/lib/prisma";
import { sendEmail } from "./channels/email";
import { sendSlackMessage } from "./channels/slack";
import { sendTeamsMessage } from "./channels/teams";
import type { NotificationContent } from "./templates";

/**
 * Dispatch a notification across all enabled channels.
 * Logs each attempt to NotificationLog for auditing.
 */
export async function notify(
  event: string,
  recipientId: string,
  recipientEmail: string,
  content: NotificationContent
) {
  // Check user's notification preferences (if any exist)
  const preferences = await prisma.notificationPreference.findMany({
    where: { userId: recipientId },
  });

  const prefMap = new Map(preferences.map((p) => [`${p.channel}:${p.event}`, p.enabled]));

  // Helper: check if channel is enabled for this event
  // Default to true if no preference is set
  function isEnabled(channel: string): boolean {
    const key = `${channel}:${event}`;
    return prefMap.get(key) ?? true;
  }

  // Send via Email
  if (isEnabled("EMAIL")) {
    const success = await sendEmail(recipientEmail, content.subject, content.emailHtml);
    await prisma.notificationLog.create({
      data: {
        recipientId,
        channel: "EMAIL",
        event,
        subject: content.subject,
        body: content.emailHtml.substring(0, 1000),
        status: success ? "SENT" : "FAILED",
        sentAt: success ? new Date() : null,
        error: success ? null : "Email delivery failed",
      },
    });
  }

  // Send via Slack
  if (isEnabled("SLACK")) {
    const success = await sendSlackMessage(content.slackText);
    await prisma.notificationLog.create({
      data: {
        recipientId,
        channel: "SLACK",
        event,
        subject: content.subject,
        body: content.slackText,
        status: success ? "SENT" : "FAILED",
        sentAt: success ? new Date() : null,
        error: success ? null : "Slack delivery failed",
      },
    });
  }

  // Send via Teams
  if (isEnabled("TEAMS")) {
    const success = await sendTeamsMessage(content.teamsTitle, content.teamsText);
    await prisma.notificationLog.create({
      data: {
        recipientId,
        channel: "TEAMS",
        event,
        subject: content.subject,
        body: content.teamsText,
        status: success ? "SENT" : "FAILED",
        sentAt: success ? new Date() : null,
        error: success ? null : "Teams delivery failed",
      },
    });
  }
}
