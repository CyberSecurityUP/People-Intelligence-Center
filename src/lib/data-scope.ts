import { prisma } from "./prisma";
import { type SessionContext } from "./auth-utils";
import { ROLES } from "./constants";

export type DataScope = {
  employeeIds: string[] | null; // null = no filter (all data)
  departmentIds: string[] | null;
  teamIds: string[] | null;
};

export async function getDataScope(ctx: SessionContext): Promise<DataScope> {
  switch (ctx.role) {
    case ROLES.ADMIN:
    case ROLES.HR_MANAGER:
      return { employeeIds: null, departmentIds: null, teamIds: null };

    case ROLES.TEAM_LEADER: {
      if (!ctx.employeeId) {
        return { employeeIds: [], departmentIds: [], teamIds: [] };
      }
      // Find teams this employee leads
      const teams = await prisma.team.findMany({
        where: { leaderId: ctx.employeeId },
        include: { employees: { select: { id: true } } },
      });
      const teamEmployeeIds = teams.flatMap((t) =>
        t.employees.map((e) => e.id)
      );
      // Find direct reports
      const directReports = await prisma.employee.findMany({
        where: { managerId: ctx.employeeId },
        select: { id: true },
      });
      const allIds = [
        ...new Set([
          ctx.employeeId,
          ...teamEmployeeIds,
          ...directReports.map((r) => r.id),
        ]),
      ];
      return {
        employeeIds: allIds,
        departmentIds: null,
        teamIds: teams.map((t) => t.id),
      };
    }

    case ROLES.EMPLOYEE:
      return {
        employeeIds: ctx.employeeId ? [ctx.employeeId] : [],
        departmentIds: null,
        teamIds: null,
      };

    default:
      return { employeeIds: [], departmentIds: [], teamIds: [] };
  }
}

/** Generate a Prisma `where` clause for employeeId filtering */
export function scopeEmployeeFilter(scope: DataScope) {
  if (scope.employeeIds === null) return {};
  return { employeeId: { in: scope.employeeIds } };
}

/** Generate a Prisma `where` clause for id-based employee filtering */
export function scopeEmployeeIdFilter(scope: DataScope) {
  if (scope.employeeIds === null) return {};
  return { id: { in: scope.employeeIds } };
}
