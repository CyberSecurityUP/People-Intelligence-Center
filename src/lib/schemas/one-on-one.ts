import { z } from "zod";

export const oneOnOneSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  scheduledAt: z.string().min(1, "Date is required"),
  duration: z.number().min(15).max(120),
  topics: z.array(z.string().min(1)).min(1, "At least one topic is required"),
});

export type OneOnOneInput = z.infer<typeof oneOnOneSchema>;
