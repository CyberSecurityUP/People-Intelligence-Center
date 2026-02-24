"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { oneOnOneSchema, type OneOnOneInput } from "@/lib/schemas/one-on-one";
import { revalidatePath } from "next/cache";

export async function createOneOnOne(data: OneOnOneInput) {
  const ctx = await requireModuleAccess("communication", "edit");
  if (!ctx.employeeId) {
    return { error: "No employee profile linked" };
  }

  const parsed = oneOnOneSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  await prisma.oneOnOne.create({
    data: {
      managerId: ctx.employeeId,
      employeeId: parsed.data.employeeId,
      scheduledAt: new Date(parsed.data.scheduledAt),
      duration: parsed.data.duration,
      status: "SCHEDULED",
      topics: {
        create: parsed.data.topics.map((title) => ({
          title,
          owner: "MANAGER",
        })),
      },
    },
  });

  revalidatePath("/communication");
  return { success: true };
}
