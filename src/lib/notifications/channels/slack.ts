import { prisma } from "@/lib/prisma";

export async function sendSlackMessage(text: string, blocks?: unknown[]): Promise<boolean> {
  try {
    const config = await prisma.integrationConfig.findUnique({
      where: { type: "SLACK" },
    });

    if (!config || !config.enabled) {
      console.log("[Slack] Not configured or disabled, skipping");
      return false;
    }

    const parsed = JSON.parse(config.config);

    const body: Record<string, unknown> = { text };
    if (parsed.channel) body.channel = parsed.channel;
    if (blocks) body.blocks = blocks;

    const response = await fetch(parsed.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      console.error("[Slack] Webhook returned", response.status);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[Slack] Failed to send:", error);
    return false;
  }
}
