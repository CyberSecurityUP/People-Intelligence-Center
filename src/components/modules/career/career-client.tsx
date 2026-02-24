"use client";

import { useTranslations } from "next-intl";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Layers,
  Brain,
  Users,
  BarChart3,
} from "lucide-react";
import { SkillAssessmentForm } from "@/components/forms/skill-assessment-form";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
} from "recharts";

const CHART_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#f97316",
];

interface CareerLevel {
  id: string;
  levelNumber: number;
  title: string;
  description: string | null;
  minSalary: number | null;
  maxSalary: number | null;
}

interface CareerLadder {
  id: string;
  name: string;
  description: string | null;
  levels: CareerLevel[];
}

interface SkillMatrixEmployee {
  employeeId: string;
  employeeName: string;
  skills: Record<string, number>;
}

interface SkillGapEntry {
  employeeId: string;
  employeeName: string;
  radarData: Array<{
    skill: string;
    current: number;
    required: number;
  }>;
}

interface CareerData {
  kpis: {
    careerLaddersCount: number;
    totalSkills: number;
    employeesWithCareerPath: number;
    avgSkillLevel: number;
  };
  ladders: CareerLadder[];
  skillMatrix: {
    employees: SkillMatrixEmployee[];
    skillNames: string[];
  };
  skillGapData: SkillGapEntry[];
  assessableSkills: { id: string; name: string; category: string; currentLevel: number }[];
}

function formatSalary(value: number | null): string {
  if (value === null) return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function getProficiencyColor(level: number): string {
  switch (level) {
    case 1:
      return "bg-red-500 text-white";
    case 2:
      return "bg-orange-500 text-white";
    case 3:
      return "bg-yellow-500 text-black";
    case 4:
      return "bg-lime-500 text-black";
    case 5:
      return "bg-green-500 text-white";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export function CareerClient({ data, role }: { data: CareerData; role: string }) {
  const t = useTranslations("career");

  return (
    <div>
      <div className="flex items-start justify-between mb-0">
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
        {data.assessableSkills.length > 0 && <SkillAssessmentForm skills={data.assessableSkills} />}
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title={t("careerLadders")}
          value={data.kpis.careerLaddersCount}
          icon={Layers}
          iconColor="text-indigo-600 dark:text-indigo-400"
        />
        <StatCard
          title={t("requiredSkills")}
          value={data.kpis.totalSkills}
          icon={Brain}
          iconColor="text-purple-600 dark:text-purple-400"
          subtitle={t("technical") + " & " + t("soft")}
        />
        <StatCard
          title={t("myCareerPath")}
          value={data.kpis.employeesWithCareerPath}
          icon={Users}
          iconColor="text-cyan-600 dark:text-cyan-400"
        />
        <StatCard
          title={t("proficiency")}
          value={data.kpis.avgSkillLevel}
          icon={BarChart3}
          iconColor="text-emerald-600 dark:text-emerald-400"
          subtitle="/ 5"
        />
      </div>

      {/* Career Ladders Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">{t("careerLadders")}</h2>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {data.ladders.map((ladder) => (
            <Card key={ladder.id} className="overflow-hidden">
              <CardHeader>
                <CardTitle>{ladder.name}</CardTitle>
                {ladder.description && (
                  <CardDescription>{ladder.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {ladder.levels.map((level, idx) => (
                    <div key={level.id} className="flex items-stretch gap-3">
                      {/* Vertical connector line and dot */}
                      <div className="flex flex-col items-center w-8 shrink-0">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            idx === ladder.levels.length - 1
                              ? "bg-indigo-600 text-white"
                              : "bg-muted text-muted-foreground border-2 border-indigo-400"
                          }`}
                        >
                          {level.levelNumber}
                        </div>
                        {idx < ladder.levels.length - 1 && (
                          <div className="w-0.5 flex-1 bg-indigo-300 dark:bg-indigo-700 min-h-[16px]" />
                        )}
                      </div>
                      {/* Level content */}
                      <div className="pb-4 flex-1 min-w-0">
                        <p className="font-medium text-sm leading-tight">
                          {level.title}
                        </p>
                        {(level.minSalary !== null ||
                          level.maxSalary !== null) && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {formatSalary(level.minSalary)} &mdash;{" "}
                            {formatSalary(level.maxSalary)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Skill Matrix Section */}
      {data.skillMatrix.employees.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">{t("skillMatrix")}</h2>
          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground sticky left-0 bg-card z-10 min-w-[160px]">
                        Employee
                      </th>
                      {data.skillMatrix.skillNames.map((skill) => (
                        <th
                          key={skill}
                          className="py-2 px-2 font-medium text-muted-foreground text-center min-w-[80px]"
                        >
                          <span className="text-xs leading-tight block">
                            {skill}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.skillMatrix.employees.map((emp) => (
                      <tr key={emp.employeeId} className="border-b last:border-0">
                        <td className="py-2 px-3 font-medium sticky left-0 bg-card z-10">
                          {emp.employeeName}
                        </td>
                        {data.skillMatrix.skillNames.map((skill) => {
                          const level = emp.skills[skill];
                          return (
                            <td key={skill} className="py-2 px-2 text-center">
                              {level ? (
                                <span
                                  className={`inline-flex items-center justify-center w-8 h-8 rounded-md text-xs font-bold border ${getProficiencyColor(
                                    level
                                  )}`}
                                >
                                  {level}
                                </span>
                              ) : (
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-md text-xs text-muted-foreground bg-muted/30">
                                  -
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Legend */}
              <div className="flex items-center gap-3 mt-4 pt-4 border-t flex-wrap">
                <span className="text-xs text-muted-foreground font-medium">
                  {t("proficiency")}:
                </span>
                {[1, 2, 3, 4, 5].map((level) => (
                  <div key={level} className="flex items-center gap-1">
                    <span
                      className={`inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold ${getProficiencyColor(
                        level
                      )}`}
                    >
                      {level}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {level === 1
                        ? "Beginner"
                        : level === 2
                          ? "Basic"
                          : level === 3
                            ? "Intermediate"
                            : level === 4
                              ? "Advanced"
                              : "Expert"}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Skill Gap Radar Charts */}
      {data.skillGapData.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">{t("skillGap")}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {data.skillGapData.map((entry, idx) => (
              <Card key={entry.employeeId}>
                <CardHeader>
                  <CardTitle className="text-base">
                    {entry.employeeName}
                  </CardTitle>
                  <CardDescription>
                    {t("currentLevel")} vs {t("targetLevel")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={entry.radarData}>
                      <PolarGrid
                        stroke="hsl(var(--border))"
                      />
                      <PolarAngleAxis
                        dataKey="skill"
                        tick={{
                          fontSize: 11,
                          fill: "hsl(var(--muted-foreground))",
                        }}
                      />
                      <PolarRadiusAxis
                        angle={90}
                        domain={[0, 5]}
                        tick={{
                          fontSize: 10,
                          fill: "hsl(var(--muted-foreground))",
                        }}
                      />
                      <Radar
                        name={t("currentLevel")}
                        dataKey="current"
                        stroke={CHART_COLORS[idx % CHART_COLORS.length]}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        fillOpacity={0.3}
                      />
                      <Radar
                        name={t("targetLevel")}
                        dataKey="required"
                        stroke={CHART_COLORS[(idx + 3) % CHART_COLORS.length]}
                        fill={CHART_COLORS[(idx + 3) % CHART_COLORS.length]}
                        fillOpacity={0.15}
                        strokeDasharray="5 5"
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 12 }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
