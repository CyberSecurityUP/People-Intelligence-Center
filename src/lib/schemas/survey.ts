import { z } from "zod";

export const surveyQuestionSchema = z.object({
  text: z.string().min(1, "Question text is required"),
  type: z.enum(["RATING", "TEXT", "MULTIPLE_CHOICE", "ENPS"]),
  options: z.string().optional(),
  required: z.boolean(),
});

export const surveySchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().optional(),
  type: z.enum(["ENGAGEMENT", "ENPS", "PULSE", "CUSTOM"]),
  isAnonymous: z.boolean(),
  questions: z.array(surveyQuestionSchema).min(1, "At least one question is required"),
});

export type SurveyInput = z.infer<typeof surveySchema>;
export type SurveyQuestionInput = z.infer<typeof surveyQuestionSchema>;
