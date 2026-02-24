import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseCSV } from "@/lib/csv";
import { auth } from "@/auth";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "HR_MANAGER"].includes((session.user as { role?: string }).role || "")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const text = await file.text();
  const rows = parseCSV(text);

  if (rows.length === 0) {
    return NextResponse.json({ error: "Empty file or invalid format" }, { status: 400 });
  }

  // Validate required columns
  const requiredColumns = ["firstName", "lastName", "email", "employeeNumber", "jobTitle", "departmentId", "hireDate"];
  const missingColumns = requiredColumns.filter((col) => !(col in rows[0]));
  if (missingColumns.length > 0) {
    return NextResponse.json(
      { error: `Missing required columns: ${missingColumns.join(", ")}` },
      { status: 400 }
    );
  }

  let created = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    try {
      // Check for duplicate email
      const existing = await prisma.employee.findUnique({
        where: { email: row.email },
      });
      if (existing) {
        skipped++;
        continue;
      }

      await prisma.employee.create({
        data: {
          firstName: row.firstName,
          lastName: row.lastName,
          email: row.email,
          employeeNumber: row.employeeNumber,
          phone: row.phone || null,
          jobTitle: row.jobTitle,
          level: row.level || null,
          departmentId: row.departmentId,
          teamId: row.teamId || null,
          managerId: row.managerId || null,
          hireDate: new Date(row.hireDate),
          salary: row.salary ? parseFloat(row.salary) : null,
          status: "ACTIVE",
        },
      });
      created++;
    } catch (error) {
      errors.push(`Row ${i + 2}: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }

  return NextResponse.json({
    success: true,
    created,
    skipped,
    errors: errors.slice(0, 10), // Limit error messages
    total: rows.length,
  });
}
