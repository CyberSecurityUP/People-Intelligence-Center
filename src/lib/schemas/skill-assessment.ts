import { z } from "zod";

export const skillAssessmentSchema = z.object({
  skills: z
    .array(
      z.object({
        skillId: z.string().min(1),
        level: z.number().min(1).max(5),
      })
    )
    .min(1, "At least one skill assessment is required"),
});

export type SkillAssessmentInput = z.infer<typeof skillAssessmentSchema>;
