import { z } from "zod";

export const wellbeingCheckinSchema = z.object({
  energyLevel: z.number().min(1).max(5),
  stressLevel: z.number().min(1).max(5),
  workloadRating: z.number().min(1).max(5),
  sleepQuality: z.number().min(1).max(5),
  workLifeBalance: z.number().min(1).max(5),
  mood: z.number().min(1).max(5),
  notes: z.string().optional(),
});

export type WellbeingCheckinInput = z.infer<typeof wellbeingCheckinSchema>;
