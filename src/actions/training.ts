"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { trainingEnrollmentSchema } from "@/lib/schemas/training-enrollment";
import { revalidatePath } from "next/cache";

export async function enrollInTraining(data: { trainingId: string }) {
  const ctx = await requireModuleAccess("training");
  if (!ctx.employeeId) {
    return { error: "No employee profile linked" };
  }

  const parsed = trainingEnrollmentSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  // Check if already enrolled
  const existing = await prisma.trainingEnrollment.findUnique({
    where: {
      trainingId_employeeId: {
        trainingId: parsed.data.trainingId,
        employeeId: ctx.employeeId,
      },
    },
  });

  if (existing) {
    return { error: "Already enrolled in this training" };
  }

  await prisma.trainingEnrollment.create({
    data: {
      trainingId: parsed.data.trainingId,
      employeeId: ctx.employeeId,
      status: "ENROLLED",
    },
  });

  revalidatePath("/training");
  return { success: true };
}

export async function unenrollFromTraining(data: { trainingId: string }) {
  const ctx = await requireModuleAccess("training");
  if (!ctx.employeeId) {
    return { error: "No employee profile linked" };
  }

  await prisma.trainingEnrollment.deleteMany({
    where: {
      trainingId: data.trainingId,
      employeeId: ctx.employeeId,
      status: "ENROLLED",
    },
  });

  revalidatePath("/training");
  return { success: true };
}
