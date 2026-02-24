import { z } from "zod";

export const emailConfigSchema = z.object({
  host: z.string().min(1, "SMTP host is required"),
  port: z.number().min(1).max(65535),
  secure: z.boolean(),
  user: z.string().min(1, "Username is required"),
  pass: z.string().min(1, "Password is required"),
  from: z.string().email("Valid from email is required"),
});

export type EmailConfigInput = z.infer<typeof emailConfigSchema>;

export const slackConfigSchema = z.object({
  webhookUrl: z.string().url("Valid webhook URL is required"),
  channel: z.string().optional(),
  botName: z.string().optional(),
});

export type SlackConfigInput = z.infer<typeof slackConfigSchema>;

export const teamsConfigSchema = z.object({
  webhookUrl: z.string().url("Valid webhook URL is required"),
});

export type TeamsConfigInput = z.infer<typeof teamsConfigSchema>;

export const webhookEndpointSchema = z.object({
  name: z.string().min(1, "Name is required"),
  url: z.string().url("Valid URL is required"),
  events: z.array(z.string()).min(1, "Select at least one event"),
  enabled: z.boolean(),
});

export type WebhookEndpointInput = z.infer<typeof webhookEndpointSchema>;

export const WEBHOOK_EVENTS = [
  "employee.created",
  "survey.completed",
  "review.submitted",
  "feedback.created",
  "burnout.detected",
  "okr.created",
  "training.enrolled",
  "checkin.submitted",
] as const;

export const NOTIFICATION_EVENTS = [
  "burnout_alert",
  "feedback_received",
  "survey_reminder",
  "review_deadline",
  "one_on_one_reminder",
  "okr_due_soon",
  "training_due",
] as const;
