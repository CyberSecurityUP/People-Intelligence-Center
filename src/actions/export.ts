"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { toCSV } from "@/lib/csv";

export async function exportEmployees() {
  await requireModuleAccess("settings");

  const employees = await prisma.employee.findMany({
    include: { department: true, team: true, manager: true },
    orderBy: { firstName: "asc" },
  });

  return toCSV(
    employees.map((e) => ({
      employeeNumber: e.employeeNumber,
      firstName: e.firstName,
      lastName: e.lastName,
      email: e.email,
      phone: e.phone || "",
      jobTitle: e.jobTitle,
      level: e.level || "",
      department: e.department.name,
      team: e.team?.name || "",
      manager: e.manager ? `${e.manager.firstName} ${e.manager.lastName}` : "",
      hireDate: e.hireDate.toISOString().split("T")[0],
      status: e.status,
      salary: e.salary?.toString() || "",
    }))
  );
}

export async function exportSurveys() {
  await requireModuleAccess("engagement");

  const surveys = await prisma.survey.findMany({
    include: { responses: true, questions: true },
    orderBy: { createdAt: "desc" },
  });

  return toCSV(
    surveys.map((s) => ({
      title: s.title,
      type: s.type,
      status: s.status,
      questions: s.questions.length,
      responses: s.responses.length,
      isAnonymous: s.isAnonymous ? "Yes" : "No",
      startDate: s.startDate?.toISOString().split("T")[0] || "",
      endDate: s.endDate?.toISOString().split("T")[0] || "",
    }))
  );
}

export async function exportReviews() {
  await requireModuleAccess("reviews");

  const reviews = await prisma.review.findMany({
    include: {
      reviewee: true,
      reviewer: true,
      cycle: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return toCSV(
    reviews.map((r) => ({
      cycle: r.cycle.name,
      reviewee: `${r.reviewee.firstName} ${r.reviewee.lastName}`,
      reviewer: `${r.reviewer.firstName} ${r.reviewer.lastName}`,
      relationship: r.relationship,
      status: r.status,
      overallRating: r.overallRating?.toString() || "",
      submittedAt: r.submittedAt?.toISOString().split("T")[0] || "",
    }))
  );
}

export async function exportTraining() {
  await requireModuleAccess("training");

  const enrollments = await prisma.trainingEnrollment.findMany({
    include: { training: true, employee: true },
    orderBy: { enrolledAt: "desc" },
  });

  return toCSV(
    enrollments.map((e) => ({
      training: e.training.title,
      employee: `${e.employee.firstName} ${e.employee.lastName}`,
      status: e.status,
      enrolledAt: e.enrolledAt.toISOString().split("T")[0],
      completedAt: e.completedAt?.toISOString().split("T")[0] || "",
      score: e.score?.toString() || "",
    }))
  );
}

export async function exportWellbeing() {
  await requireModuleAccess("wellbeing");

  const checkins = await prisma.wellbeingCheckin.findMany({
    include: { employee: true },
    orderBy: { date: "desc" },
  });

  return toCSV(
    checkins.map((c) => ({
      employee: `${c.employee.firstName} ${c.employee.lastName}`,
      date: c.date.toISOString().split("T")[0],
      energyLevel: c.energyLevel,
      stressLevel: c.stressLevel,
      workload: c.workloadRating,
      sleepQuality: c.sleepQuality || "",
      workLifeBalance: c.workLifeBalance,
      mood: c.mood,
      burnoutRisk: c.burnoutRiskScore?.toString() || "",
    }))
  );
}

export async function exportOKRs() {
  await requireModuleAccess("performance");

  const objectives = await prisma.objective.findMany({
    include: { employee: true, keyResults: true },
    orderBy: { createdAt: "desc" },
  });

  return toCSV(
    objectives.map((o) => ({
      employee: `${o.employee.firstName} ${o.employee.lastName}`,
      title: o.title,
      type: o.type,
      status: o.status,
      progress: `${Math.round(o.progress)}%`,
      keyResults: o.keyResults.length,
      startDate: o.startDate.toISOString().split("T")[0],
      dueDate: o.dueDate.toISOString().split("T")[0],
    }))
  );
}
