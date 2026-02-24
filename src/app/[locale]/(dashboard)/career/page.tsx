import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { CareerClient } from "@/components/modules/career/career-client";
import { requireModuleAccess } from "@/lib/auth-utils";
import { getDataScope, scopeEmployeeFilter } from "@/lib/data-scope";

async function getCareerData(employeeFilter: Record<string, unknown>) {
  const [ladders, employeeSkills, skills, careerPaths] = await Promise.all([
    // Career ladders are company-wide (no filter)
    prisma.careerLadder.findMany({
      include: { levels: { orderBy: { levelNumber: "asc" } } },
    }),
    // EmployeeSkill: filter by scope
    prisma.employeeSkill.findMany({
      where: employeeFilter,
      include: { employee: true, skill: true },
    }),
    // Skills catalog is company-wide (no filter)
    prisma.skill.findMany(),
    // CareerPath: filter by scope
    prisma.careerPath.findMany({
      where: employeeFilter,
      include: { employee: true },
    }),
  ]);

  // Fetch career levels with required skills for skill gap analysis
  const careerLevels = await prisma.careerLevel.findMany({
    include: { requiredSkills: { include: { skill: true } } },
  });

  // Build skill matrix data: group by employee
  const employeeSkillMap: Record<
    string,
    { employeeId: string; employeeName: string; skills: Record<string, number> }
  > = {};

  for (const es of employeeSkills) {
    if (!employeeSkillMap[es.employeeId]) {
      employeeSkillMap[es.employeeId] = {
        employeeId: es.employeeId,
        employeeName: `${es.employee.firstName} ${es.employee.lastName}`,
        skills: {},
      };
    }
    employeeSkillMap[es.employeeId].skills[es.skill.name] = es.level;
  }

  const skillMatrixEmployees = Object.values(employeeSkillMap);

  // Unique skill names that appear in employee skills
  const skillNames = [...new Set(employeeSkills.map((es) => es.skill.name))];

  // Build skill gap data for employees that have a targetLevelId
  const skillGapData: Array<{
    employeeId: string;
    employeeName: string;
    radarData: Array<{
      skill: string;
      current: number;
      required: number;
    }>;
  }> = [];

  for (const cp of careerPaths) {
    if (!cp.targetLevelId) continue;

    const targetLevel = careerLevels.find((cl) => cl.id === cp.targetLevelId);
    if (!targetLevel || targetLevel.requiredSkills.length === 0) continue;

    const empSkills = employeeSkills.filter(
      (es) => es.employeeId === cp.employeeId
    );
    const empSkillMap: Record<string, number> = {};
    for (const es of empSkills) {
      empSkillMap[es.skill.name] = es.level;
    }

    const radarData = targetLevel.requiredSkills.map((rs) => ({
      skill: rs.skill.name,
      current: empSkillMap[rs.skill.name] ?? 0,
      required: rs.requiredLevel,
    }));

    if (radarData.length > 0) {
      skillGapData.push({
        employeeId: cp.employeeId,
        employeeName: `${cp.employee.firstName} ${cp.employee.lastName}`,
        radarData,
      });
    }
  }

  // KPI calculations
  const careerLaddersCount = ladders.length;
  const totalSkills = skills.length;
  const employeesWithCareerPath = careerPaths.length;
  const avgSkillLevel =
    employeeSkills.length > 0
      ? employeeSkills.reduce((sum, es) => sum + es.level, 0) /
        employeeSkills.length
      : 0;

  // Serialize ladders for client
  const serializedLadders = ladders.map((ladder) => ({
    id: ladder.id,
    name: ladder.name,
    description: ladder.description,
    levels: ladder.levels.map((level) => ({
      id: level.id,
      levelNumber: level.levelNumber,
      title: level.title,
      description: level.description,
      minSalary: level.minSalary,
      maxSalary: level.maxSalary,
    })),
  }));

  return {
    kpis: {
      careerLaddersCount,
      totalSkills,
      employeesWithCareerPath,
      avgSkillLevel: Number(avgSkillLevel.toFixed(1)),
    },
    ladders: serializedLadders,
    skillMatrix: {
      employees: skillMatrixEmployees,
      skillNames,
    },
    skillGapData,
  };
}

export default async function CareerPage() {
  const t = await getTranslations("career");
  const ctx = await requireModuleAccess("career");
  const scope = await getDataScope(ctx);
  const employeeFilter = scopeEmployeeFilter(scope);
  const data = await getCareerData(employeeFilter);

  const allSkills = await prisma.skill.findMany({ orderBy: { category: "asc" } });
  const mySkillLevels = ctx.employeeId
    ? await prisma.employeeSkill.findMany({
        where: { employeeId: ctx.employeeId },
        select: { skillId: true, level: true },
      })
    : [];
  const skillLevelMap = new Map(mySkillLevels.map(s => [s.skillId, s.level]));
  const assessableSkills = allSkills.map(s => ({
    id: s.id,
    name: s.name,
    category: s.category,
    currentLevel: skillLevelMap.get(s.id) ?? 1,
  }));

  return <CareerClient data={{ ...data, assessableSkills }} role={ctx.role} />;
}
