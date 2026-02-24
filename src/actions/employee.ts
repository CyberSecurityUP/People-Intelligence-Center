"use server";

import { prisma } from "@/lib/prisma";
import { requireModuleAccess } from "@/lib/auth-utils";
import { employeeSchema, type EmployeeInput } from "@/lib/schemas/employee";
import { revalidatePath } from "next/cache";
import { fireWebhooks } from "@/lib/webhooks";

export async function createEmployee(data: EmployeeInput) {
  await requireModuleAccess("settings", "edit");

  const parsed = employeeSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid data" };
  }

  // Check for duplicate email
  const existing = await prisma.employee.findUnique({
    where: { email: parsed.data.email },
  });
  if (existing) {
    return { error: "An employee with this email already exists" };
  }

  // Check for duplicate employee number
  const existingNumber = await prisma.employee.findUnique({
    where: { employeeNumber: parsed.data.employeeNumber },
  });
  if (existingNumber) {
    return { error: "An employee with this number already exists" };
  }

  await prisma.employee.create({
    data: {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email,
      employeeNumber: parsed.data.employeeNumber,
      phone: parsed.data.phone || null,
      jobTitle: parsed.data.jobTitle,
      level: parsed.data.level || null,
      departmentId: parsed.data.departmentId,
      teamId: parsed.data.teamId || null,
      managerId: parsed.data.managerId || null,
      hireDate: new Date(parsed.data.hireDate),
      salary: parsed.data.salary || null,
      status: "ACTIVE",
    },
  });

  fireWebhooks("employee.created", { email: parsed.data.email, name: `${parsed.data.firstName} ${parsed.data.lastName}` }).catch(console.error);

  revalidatePath("/settings");
  return { success: true };
}
