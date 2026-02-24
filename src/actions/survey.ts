"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { surveySchema, type SurveyInput } from "@/lib/schemas/survey";
import { revalidatePath } from "next/cache";

export async function createSurvey(data: SurveyInput) {
  const ctx = await requireModuleAccess("engagement", "edit");

  const parsed = surveySchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  await prisma.survey.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      type: parsed.data.type,
      isAnonymous: parsed.data.isAnonymous,
      status: "DRAFT",
      createdById: ctx.userId,
      questions: {
        create: parsed.data.questions.map((q, index) => ({
          text: q.text,
          type: q.type,
          options: q.options || null,
          order: index + 1,
          required: q.required,
        })),
      },
    },
  });

  revalidatePath("/engagement");
  return { success: true };
}
