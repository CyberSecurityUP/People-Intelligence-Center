import { z } from "zod";

export const reviewCycleSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  type: z.enum(["ANNUAL", "SEMI_ANNUAL", "QUARTERLY", "360"]),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
});

export type ReviewCycleInput = z.infer<typeof reviewCycleSchema>;
