import { z } from "zod";

export const trainingEnrollmentSchema = z.object({
  trainingId: z.string().min(1, "Training is required"),
});

export type TrainingEnrollmentInput = z.infer<typeof trainingEnrollmentSchema>;
