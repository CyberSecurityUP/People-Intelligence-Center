"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { reviewCycleSchema, type ReviewCycleInput } from "@/lib/schemas/review-cycle";
import { revalidatePath } from "next/cache";

export async function createReviewCycle(data: ReviewCycleInput) {
  const ctx = await requireModuleAccess("reviews", "edit");

  const parsed = reviewCycleSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  await prisma.reviewCycle.create({
    data: {
      name: parsed.data.name,
      type: parsed.data.type,
      status: "DRAFT",
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
    },
  });

  revalidatePath("/reviews");
  return { success: true };
}
