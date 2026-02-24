import { z } from "zod";

export const employeeSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  employeeNumber: z.string().min(1, "Employee number is required"),
  phone: z.string().optional(),
  jobTitle: z.string().min(1, "Job title is required"),
  level: z
    .enum(["JR", "MID", "SR", "LEAD", "MANAGER", "DIRECTOR", "VP", "C_LEVEL"])
    .optional(),
  departmentId: z.string().min(1, "Department is required"),
  teamId: z.string().optional(),
  managerId: z.string().optional(),
  hireDate: z.string().min(1, "Hire date is required"),
  salary: z.number().optional(),
});

export type EmployeeInput = z.infer<typeof employeeSchema>;
