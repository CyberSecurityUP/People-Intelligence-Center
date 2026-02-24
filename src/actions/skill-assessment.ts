"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { skillAssessmentSchema, type SkillAssessmentInput } from "@/lib/schemas/skill-assessment";
import { revalidatePath } from "next/cache";

export async function submitSkillAssessment(data: SkillAssessmentInput) {
  const ctx = await requireModuleAccess("career");
  if (!ctx.employeeId) {
    return { error: "No employee profile linked" };
  }

  const parsed = skillAssessmentSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  // Upsert each skill assessment
  for (const skill of parsed.data.skills) {
    await prisma.employeeSkill.upsert({
      where: {
        employeeId_skillId: {
          employeeId: ctx.employeeId,
          skillId: skill.skillId,
        },
      },
      update: {
        level: skill.level,
        assessedAt: new Date(),
      },
      create: {
        employeeId: ctx.employeeId,
        skillId: skill.skillId,
        level: skill.level,
      },
    });
  }

  revalidatePath("/career");
  return { success: true };
}
