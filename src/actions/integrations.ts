"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import {
  emailConfigSchema,
  slackConfigSchema,
  teamsConfigSchema,
  webhookEndpointSchema,
  type EmailConfigInput,
  type SlackConfigInput,
  type TeamsConfigInput,
  type WebhookEndpointInput,
} from "@/lib/schemas/integration";
import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";

// ============================================================
// Integration Config CRUD
// ============================================================

export async function saveIntegrationConfig(
  type: "EMAIL" | "SLACK" | "TEAMS",
  config: EmailConfigInput | SlackConfigInput | TeamsConfigInput,
  enabled: boolean
) {
  await requireModuleAccess("settings", "edit");

  // Validate based on type
  let parsed;
  if (type === "EMAIL") {
    parsed = emailConfigSchema.safeParse(config);
  } else if (type === "SLACK") {
    parsed = slackConfigSchema.safeParse(config);
  } else {
    parsed = teamsConfigSchema.safeParse(config);
  }

  if (!parsed.success) {
    return { error: "Invalid configuration" };
  }

  await prisma.integrationConfig.upsert({
    where: { type },
    create: {
      type,
      enabled,
      config: JSON.stringify(parsed.data),
      status: "DISCONNECTED",
    },
    update: {
      enabled,
      config: JSON.stringify(parsed.data),
      status: "DISCONNECTED",
    },
  });

  revalidatePath("/settings");
  return { success: true };
}

export async function testIntegration(type: "EMAIL" | "SLACK" | "TEAMS") {
  await requireModuleAccess("settings", "edit");

  const integration = await prisma.integrationConfig.findUnique({
    where: { type },
  });

  if (!integration) {
    return { error: "Integration not configured" };
  }

  try {
    const config = JSON.parse(integration.config);

    if (type === "EMAIL") {
      // Test SMTP connection (placeholder - actual nodemailer test in Phase 5)
      if (!config.host || !config.port) {
        throw new Error("Invalid SMTP configuration");
      }
    } else if (type === "SLACK") {
      // Test Slack webhook
      const response = await fetch(config.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: "PIC Integration Test - Connection successful!",
        }),
      });
      if (!response.ok) {
        throw new Error(`Slack returned ${response.status}`);
      }
    } else if (type === "TEAMS") {
      // Test Teams webhook
      const response = await fetch(config.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          "@type": "MessageCard",
          summary: "PIC Test",
          text: "PIC Integration Test - Connection successful!",
        }),
      });
      if (!response.ok) {
        throw new Error(`Teams returned ${response.status}`);
      }
    }

    await prisma.integrationConfig.update({
      where: { type },
      data: { status: "CONNECTED", lastTestedAt: new Date() },
    });

    revalidatePath("/settings");
    return { success: true };
  } catch (e) {
    await prisma.integrationConfig.update({
      where: { type },
      data: { status: "ERROR" },
    });

    revalidatePath("/settings");
    return { error: e instanceof Error ? e.message : "Connection failed" };
  }
}

export async function toggleIntegration(type: "EMAIL" | "SLACK" | "TEAMS", enabled: boolean) {
  await requireModuleAccess("settings", "edit");

  await prisma.integrationConfig.update({
    where: { type },
    data: { enabled },
  });

  revalidatePath("/settings");
  return { success: true };
}

// ============================================================
// Webhook Endpoint CRUD
// ============================================================

export async function createWebhookEndpoint(data: WebhookEndpointInput) {
  await requireModuleAccess("settings", "edit");

  const parsed = webhookEndpointSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  const secret = randomBytes(32).toString("hex");

  await prisma.webhookEndpoint.create({
    data: {
      name: parsed.data.name,
      url: parsed.data.url,
      secret,
      events: JSON.stringify(parsed.data.events),
      enabled: parsed.data.enabled,
    },
  });

  revalidatePath("/settings");
  return { success: true, secret };
}

export async function updateWebhookEndpoint(id: string, data: WebhookEndpointInput) {
  await requireModuleAccess("settings", "edit");

  const parsed = webhookEndpointSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  await prisma.webhookEndpoint.update({
    where: { id },
    data: {
      name: parsed.data.name,
      url: parsed.data.url,
      events: JSON.stringify(parsed.data.events),
      enabled: parsed.data.enabled,
    },
  });

  revalidatePath("/settings");
  return { success: true };
}

export async function deleteWebhookEndpoint(id: string) {
  await requireModuleAccess("settings", "edit");

  try {
    await prisma.webhookEndpoint.delete({ where: { id } });
    revalidatePath("/settings");
    return { success: true };
  } catch {
    return { error: "Failed to delete webhook" };
  }
}
