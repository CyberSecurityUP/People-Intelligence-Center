"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { wellbeingCheckinSchema, type WellbeingCheckinInput } from "@/lib/schemas/wellbeing";
import { revalidatePath } from "next/cache";
import { triggerBurnoutAlert } from "@/lib/notifications/triggers";

function calculateBurnoutRisk(input: WellbeingCheckinInput): number {
  // Higher stress, higher workload, lower energy, lower balance, lower mood → higher risk
  const stressWeight = input.stressLevel / 5;
  const workloadWeight = input.workloadRating / 5;
  const energyWeight = (6 - input.energyLevel) / 5;
  const balanceWeight = (6 - input.workLifeBalance) / 5;
  const moodWeight = (6 - input.mood) / 5;
  const sleepWeight = (6 - input.sleepQuality) / 5;

  const risk =
    stressWeight * 0.25 +
    workloadWeight * 0.2 +
    energyWeight * 0.15 +
    balanceWeight * 0.15 +
    moodWeight * 0.15 +
    sleepWeight * 0.1;

  return Math.round(risk * 100) / 100;
}

export async function submitCheckin(data: WellbeingCheckinInput) {
  const ctx = await requireModuleAccess("wellbeing");
  if (!ctx.employeeId) {
    return { error: "No employee profile linked" };
  }

  const parsed = wellbeingCheckinSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  const burnoutRiskScore = calculateBurnoutRisk(parsed.data);

  await prisma.wellbeingCheckin.create({
    data: {
      employeeId: ctx.employeeId,
      energyLevel: parsed.data.energyLevel,
      stressLevel: parsed.data.stressLevel,
      workloadRating: parsed.data.workloadRating,
      sleepQuality: parsed.data.sleepQuality,
      workLifeBalance: parsed.data.workLifeBalance,
      mood: parsed.data.mood,
      notes: parsed.data.notes || null,
      burnoutRiskScore,
    },
  });

  // Trigger burnout alert notification if risk is high
  if (burnoutRiskScore >= 0.7) {
    triggerBurnoutAlert(ctx.employeeId, burnoutRiskScore).catch(console.error);
  }

  revalidatePath("/wellbeing");
  return { success: true, burnoutRiskScore };
}
