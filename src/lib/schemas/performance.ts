import { z } from "zod";

export const keyResultSchema = z.object({
  title: z.string().min(1, "Title is required"),
  metricType: z.enum(["PERCENTAGE", "NUMBER", "CURRENCY", "BOOLEAN"]),
  targetValue: z.number().min(0),
  unit: z.string().optional(),
});

export const objectiveSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().optional(),
  type: z.enum(["INDIVIDUAL", "TEAM", "COMPANY"]),
  startDate: z.string().min(1, "Start date is required"),
  dueDate: z.string().min(1, "Due date is required"),
  keyResults: z.array(keyResultSchema).min(1, "At least one key result is required"),
});

export type ObjectiveInput = z.infer<typeof objectiveSchema>;
export type KeyResultInput = z.infer<typeof keyResultSchema>;
