"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { feedbackSchema, type FeedbackInput } from "@/lib/schemas/feedback";
import { revalidatePath } from "next/cache";
import { triggerFeedbackReceived } from "@/lib/notifications/triggers";
import { fireWebhooks } from "@/lib/webhooks";

export async function createFeedback(data: FeedbackInput) {
  const ctx = await requireModuleAccess("communication");
  if (!ctx.employeeId) {
    return { error: "No employee profile linked" };
  }

  const parsed = feedbackSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  if (parsed.data.toId === ctx.employeeId) {
    return { error: "Cannot send feedback to yourself" };
  }

  await prisma.feedback.create({
    data: {
      fromId: ctx.employeeId,
      toId: parsed.data.toId,
      type: parsed.data.type,
      content: parsed.data.content,
      isPublic: parsed.data.isPublic,
    },
  });

  // Trigger feedback notification + webhook
  triggerFeedbackReceived(ctx.employeeId, parsed.data.toId, parsed.data.type).catch(console.error);
  fireWebhooks("feedback.created", { fromId: ctx.employeeId, toId: parsed.data.toId, type: parsed.data.type }).catch(console.error);

  revalidatePath("/communication");
  return { success: true };
}
