import { createHmac } from "crypto";
import { prisma } from "@/lib/prisma";

/**
 * Fire outbound webhooks for a given event.
 * Sends HTTP POST with JSON payload and HMAC-SHA256 signature header.
 */
export async function fireWebhooks(event: string, payload: Record<string, unknown>) {
  const endpoints = await prisma.webhookEndpoint.findMany({
    where: { enabled: true },
  });

  for (const endpoint of endpoints) {
    const events: string[] = JSON.parse(endpoint.events);
    if (!events.includes(event)) continue;

    const body = JSON.stringify({
      event,
      timestamp: new Date().toISOString(),
      data: payload,
    });

    const signature = createHmac("sha256", endpoint.secret).update(body).digest("hex");

    // Fire and forget with retry logic
    deliverWebhook(endpoint.id, endpoint.url, body, signature).catch(console.error);
  }
}

async function deliverWebhook(endpointId: string, url: string, body: string, signature: string) {
  const maxRetries = 3;
  let lastError: string | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-PIC-Signature": signature,
          "X-PIC-Event": JSON.parse(body).event,
        },
        body,
        signal: AbortSignal.timeout(10000),
      });

      if (response.ok) {
        await prisma.webhookEndpoint.update({
          where: { id: endpointId },
          data: { lastCalledAt: new Date() },
        });
        return;
      }

      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Unknown error";
    }

    // Exponential backoff: 1s, 2s, 4s
    if (attempt < maxRetries - 1) {
      await new Promise((resolve) => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }

  console.error(`[Webhook] Failed to deliver to ${url} after ${maxRetries} attempts: ${lastError}`);
}
