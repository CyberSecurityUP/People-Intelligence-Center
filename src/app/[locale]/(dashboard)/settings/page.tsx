import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { SettingsClient } from "@/components/modules/settings/settings-client";
import { requireModuleAccess } from "@/lib/auth-utils";

async function getSettingsData() {
  const [users, departments, teams, managers, integrations, webhooks] = await Promise.all([
    prisma.user.findMany({
      include: { employee: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.department.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.team.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.employee.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, firstName: true, lastName: true },
      orderBy: { firstName: "asc" },
    }),
    prisma.integrationConfig.findMany({
      orderBy: { type: "asc" },
    }),
    prisma.webhookEndpoint.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    users,
    departments: departments.map((d) => ({ id: d.id, name: d.name })),
    teams: teams.map((t) => ({ id: t.id, name: t.name })),
    managers: managers.map((m) => ({ id: m.id, name: `${m.firstName} ${m.lastName}` })),
    integrations: integrations.map((i) => ({
      id: i.id,
      type: i.type,
      enabled: i.enabled,
      config: i.config,
      status: i.status,
      lastTestedAt: i.lastTestedAt?.toISOString() || null,
    })),
    webhooks: webhooks.map((w) => ({
      id: w.id,
      name: w.name,
      url: w.url,
      secret: w.secret,
      events: w.events,
      enabled: w.enabled,
      lastCalledAt: w.lastCalledAt?.toISOString() || null,
    })),
  };
}

export default async function SettingsPage() {
  const ctx = await requireModuleAccess("settings");
  const t = await getTranslations("settings");
  const data = await getSettingsData();

  return <SettingsClient data={data} role={ctx.role} />;
}
