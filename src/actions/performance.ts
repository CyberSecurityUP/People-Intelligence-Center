"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { objectiveSchema, type ObjectiveInput } from "@/lib/schemas/performance";
import { revalidatePath } from "next/cache";

export async function createObjective(data: ObjectiveInput) {
  const ctx = await requireModuleAccess("performance");
  if (!ctx.employeeId) {
    return { error: "No employee profile linked" };
  }

  const parsed = objectiveSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  await prisma.objective.create({
    data: {
      employeeId: ctx.employeeId,
      title: parsed.data.title,
      description: parsed.data.description || null,
      type: parsed.data.type,
      status: "ON_TRACK",
      progress: 0,
      startDate: new Date(parsed.data.startDate),
      dueDate: new Date(parsed.data.dueDate),
      keyResults: {
        create: parsed.data.keyResults.map((kr) => ({
          title: kr.title,
          metricType: kr.metricType,
          targetValue: kr.targetValue,
          unit: kr.unit || null,
          currentValue: 0,
          progress: 0,
        })),
      },
    },
  });

  revalidatePath("/performance");
  return { success: true };
}
