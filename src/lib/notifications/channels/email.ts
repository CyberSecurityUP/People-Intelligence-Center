import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

let transporter: nodemailer.Transporter | null = null;

async function getTransporter() {
  if (transporter) return transporter;

  const config = await prisma.integrationConfig.findUnique({
    where: { type: "EMAIL" },
  });

  if (!config || !config.enabled) {
    return null;
  }

  const parsed = JSON.parse(config.config);

  transporter = nodemailer.createTransport({
    host: parsed.host,
    port: parsed.port,
    secure: parsed.secure,
    auth: {
      user: parsed.user,
      pass: parsed.pass,
    },
  });

  return transporter;
}

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  try {
    const transport = await getTransporter();
    if (!transport) {
      console.log("[Email] No email transport configured, skipping");
      return false;
    }

    const config = await prisma.integrationConfig.findUnique({
      where: { type: "EMAIL" },
    });
    const parsed = JSON.parse(config!.config);

    await transport.sendMail({
      from: parsed.from,
      to,
      subject,
      html,
    });

    return true;
  } catch (error) {
    console.error("[Email] Failed to send:", error);
    // Reset transporter on error so it reconnects next time
    transporter = null;
    return false;
  }
}

// Reset cached transporter (call when config changes)
export function resetEmailTransporter() {
  transporter = null;
}
