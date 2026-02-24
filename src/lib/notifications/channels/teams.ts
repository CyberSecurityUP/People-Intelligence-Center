import { prisma } from "@/lib/prisma";

export async function sendTeamsMessage(title: string, text: string): Promise<boolean> {
  try {
    const config = await prisma.integrationConfig.findUnique({
      where: { type: "TEAMS" },
    });

    if (!config || !config.enabled) {
      console.log("[Teams] Not configured or disabled, skipping");
      return false;
    }

    const parsed = JSON.parse(config.config);

    const response = await fetch(parsed.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        "@type": "MessageCard",
        "@context": "http://schema.org/extensions",
        summary: title,
        themeColor: "0076D7",
        title,
        text,
      }),
    });

    if (!response.ok) {
      console.error("[Teams] Webhook returned", response.status);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[Teams] Failed to send:", error);
    return false;
  }
}
