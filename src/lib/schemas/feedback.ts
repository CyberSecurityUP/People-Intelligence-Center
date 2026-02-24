import { z } from "zod";

export const feedbackSchema = z.object({
  toId: z.string().min(1, "Recipient is required"),
  type: z.enum(["PRAISE", "CONSTRUCTIVE", "SUGGESTION"]),
  content: z.string().min(1, "Content is required").max(2000),
  isPublic: z.boolean(),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;
