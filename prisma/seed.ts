import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.join(process.cwd(), "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Clear all data
  await prisma.surveyAnswer.deleteMany();
  await prisma.surveyResponse.deleteMany();
  await prisma.surveyQuestion.deleteMany();
  await prisma.survey.deleteMany();
  await prisma.reviewCompetency.deleteMany();
  await prisma.review.deleteMany();
  await prisma.reviewCycle.deleteMany();
  await prisma.competency.deleteMany();
  await prisma.keyResult.deleteMany();
  await prisma.objective.deleteMany();
  await prisma.nineBoxPosition.deleteMany();
  await prisma.trainingEnrollment.deleteMany();
  await prisma.training.deleteMany();
  await prisma.careerLevelSkill.deleteMany();
  await prisma.careerLevel.deleteMany();
  await prisma.careerLadder.deleteMany();
  await prisma.careerPath.deleteMany();
  await prisma.employeeSkill.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.oneOnOneTopic.deleteMany();
  await prisma.oneOnOne.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.wellbeingCheckin.deleteMany();
  await prisma.turnoverRisk.deleteMany();
  await prisma.turnoverEvent.deleteMany();
  await prisma.talentAssessment.deleteMany();
  await prisma.successionCandidate.deleteMany();
  await prisma.successionPlan.deleteMany();
  await prisma.analyticsSnapshot.deleteMany();
  await prisma.user.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.team.deleteMany();
  await prisma.department.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  // Create departments
  const engineering = await prisma.department.create({
    data: { name: "Engineering", description: "Software Engineering & Technology" },
  });
  const product = await prisma.department.create({
    data: { name: "Product", description: "Product Management & Design" },
  });
  const hr = await prisma.department.create({
    data: { name: "Human Resources", description: "People Operations & Culture" },
  });

  // Create teams
  const backend = await prisma.team.create({
    data: { name: "Backend", departmentId: engineering.id },
  });
  const frontend = await prisma.team.create({
    data: { name: "Frontend", departmentId: engineering.id },
  });
  const design = await prisma.team.create({
    data: { name: "Product Design", departmentId: product.id },
  });
  const pmTeam = await prisma.team.create({
    data: { name: "Product Management", departmentId: product.id },
  });

  // Create employees
  const employees = await Promise.all([
    prisma.employee.create({
      data: {
        employeeNumber: "EMP001",
        firstName: "Carlos",
        lastName: "Admin",
        email: "admin@pic.com",
        hireDate: new Date("2020-01-15"),
        status: "ACTIVE",
        jobTitle: "CTO",
        level: "C_LEVEL",
        salary: 25000,
        departmentId: engineering.id,
        teamId: backend.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP002",
        firstName: "Ana",
        lastName: "Silva",
        email: "hr@pic.com",
        hireDate: new Date("2021-03-01"),
        status: "ACTIVE",
        jobTitle: "HR Director",
        level: "DIRECTOR",
        salary: 18000,
        departmentId: hr.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP003",
        firstName: "Rafael",
        lastName: "Costa",
        email: "leader@pic.com",
        hireDate: new Date("2021-06-15"),
        status: "ACTIVE",
        jobTitle: "Tech Lead",
        level: "LEAD",
        salary: 16000,
        departmentId: engineering.id,
        teamId: backend.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP004",
        firstName: "Julia",
        lastName: "Santos",
        email: "employee@pic.com",
        hireDate: new Date("2022-09-01"),
        status: "ACTIVE",
        jobTitle: "Frontend Developer",
        level: "MID",
        salary: 9000,
        departmentId: engineering.id,
        teamId: frontend.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP005",
        firstName: "Lucas",
        lastName: "Oliveira",
        email: "lucas@pic.com",
        hireDate: new Date("2023-01-10"),
        status: "ACTIVE",
        jobTitle: "Backend Developer",
        level: "SR",
        salary: 14000,
        departmentId: engineering.id,
        teamId: backend.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP006",
        firstName: "Mariana",
        lastName: "Ferreira",
        email: "mariana@pic.com",
        hireDate: new Date("2022-04-15"),
        status: "ACTIVE",
        jobTitle: "Product Manager",
        level: "SR",
        salary: 15000,
        departmentId: product.id,
        teamId: pmTeam.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP007",
        firstName: "Pedro",
        lastName: "Almeida",
        email: "pedro@pic.com",
        hireDate: new Date("2023-07-01"),
        status: "ACTIVE",
        jobTitle: "Junior Developer",
        level: "JR",
        salary: 5500,
        departmentId: engineering.id,
        teamId: frontend.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP008",
        firstName: "Camila",
        lastName: "Ribeiro",
        email: "camila@pic.com",
        hireDate: new Date("2021-11-15"),
        status: "ACTIVE",
        jobTitle: "UX Designer",
        level: "SR",
        salary: 13000,
        departmentId: product.id,
        teamId: design.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP009",
        firstName: "Thiago",
        lastName: "Mendes",
        email: "thiago@pic.com",
        hireDate: new Date("2024-02-01"),
        status: "ACTIVE",
        jobTitle: "Backend Developer",
        level: "JR",
        salary: 6000,
        departmentId: engineering.id,
        teamId: backend.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP010",
        firstName: "Beatriz",
        lastName: "Carvalho",
        email: "beatriz@pic.com",
        hireDate: new Date("2020-08-01"),
        status: "ACTIVE",
        jobTitle: "Product Director",
        level: "DIRECTOR",
        salary: 20000,
        departmentId: product.id,
        teamId: pmTeam.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP011",
        firstName: "Fernando",
        lastName: "Lima",
        email: "fernando@pic.com",
        hireDate: new Date("2022-01-10"),
        status: "ACTIVE",
        jobTitle: "DevOps Engineer",
        level: "MID",
        salary: 11000,
        departmentId: engineering.id,
        teamId: backend.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP012",
        firstName: "Isabela",
        lastName: "Souza",
        email: "isabela@pic.com",
        hireDate: new Date("2023-05-15"),
        status: "ACTIVE",
        jobTitle: "UI Designer",
        level: "MID",
        salary: 10000,
        departmentId: product.id,
        teamId: design.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP013",
        firstName: "Gabriel",
        lastName: "Martins",
        email: "gabriel@pic.com",
        hireDate: new Date("2024-06-01"),
        status: "ACTIVE",
        jobTitle: "Frontend Developer",
        level: "JR",
        salary: 5000,
        departmentId: engineering.id,
        teamId: frontend.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP014",
        firstName: "Larissa",
        lastName: "Pereira",
        email: "larissa@pic.com",
        hireDate: new Date("2021-09-01"),
        status: "ON_LEAVE",
        jobTitle: "Senior Developer",
        level: "SR",
        salary: 14500,
        departmentId: engineering.id,
        teamId: backend.id,
      },
    }),
    prisma.employee.create({
      data: {
        employeeNumber: "EMP015",
        firstName: "Ricardo",
        lastName: "Nunes",
        email: "ricardo@pic.com",
        hireDate: new Date("2023-11-01"),
        status: "ACTIVE",
        jobTitle: "HR Analyst",
        level: "MID",
        salary: 8000,
        departmentId: hr.id,
      },
    }),
  ]);

  // Set manager relationships
  await prisma.employee.update({
    where: { id: employees[2].id },
    data: { managerId: employees[0].id },
  });
  await prisma.employee.update({
    where: { id: employees[3].id },
    data: { managerId: employees[2].id },
  });
  await prisma.employee.update({
    where: { id: employees[4].id },
    data: { managerId: employees[2].id },
  });
  await prisma.employee.update({
    where: { id: employees[6].id },
    data: { managerId: employees[2].id },
  });
  await prisma.employee.update({
    where: { id: employees[8].id },
    data: { managerId: employees[2].id },
  });

  // Create users (linked to employees)
  await Promise.all([
    prisma.user.create({
      data: { email: "admin@pic.com", hashedPassword, name: "Carlos Admin", role: "ADMIN", employeeId: employees[0].id },
    }),
    prisma.user.create({
      data: { email: "hr@pic.com", hashedPassword, name: "Ana Silva", role: "HR_MANAGER", employeeId: employees[1].id },
    }),
    prisma.user.create({
      data: { email: "leader@pic.com", hashedPassword, name: "Rafael Costa", role: "TEAM_LEADER", employeeId: employees[2].id },
    }),
    prisma.user.create({
      data: { email: "employee@pic.com", hashedPassword, name: "Julia Santos", role: "EMPLOYEE", employeeId: employees[3].id },
    }),
  ]);

  // Update team leaders
  await prisma.team.update({ where: { id: backend.id }, data: { leaderId: employees[2].id } });
  await prisma.team.update({ where: { id: frontend.id }, data: { leaderId: employees[3].id } });
  await prisma.team.update({ where: { id: design.id }, data: { leaderId: employees[7].id } });

  // MODULE 1: Turnover data
  await Promise.all([
    prisma.turnoverEvent.create({
      data: {
        employeeId: "ex-001", employeeName: "João Removed", departmentId: engineering.id,
        type: "VOLUNTARY", reason: "Better opportunity", exitDate: new Date("2024-08-15"), tenure: 540,
      },
    }),
    prisma.turnoverEvent.create({
      data: {
        employeeId: "ex-002", employeeName: "Maria Gone", departmentId: product.id,
        type: "VOLUNTARY", reason: "Career change", exitDate: new Date("2024-10-01"), tenure: 365,
      },
    }),
    prisma.turnoverEvent.create({
      data: {
        employeeId: "ex-003", employeeName: "André Left", departmentId: engineering.id,
        type: "INVOLUNTARY", reason: "Performance", exitDate: new Date("2025-01-10"), tenure: 180,
      },
    }),
  ]);

  // Flight risks
  await Promise.all([
    prisma.turnoverRisk.create({
      data: {
        employeeId: employees[6].id, riskScore: 0.82, riskLevel: "CRITICAL",
        factors: JSON.stringify(["Low salary", "No career growth", "Short tenure"]),
        recommendation: "Urgent: discuss career path and salary adjustment",
      },
    }),
    prisma.turnoverRisk.create({
      data: {
        employeeId: employees[8].id, riskScore: 0.65, riskLevel: "HIGH",
        factors: JSON.stringify(["Recent negative feedback", "High workload"]),
        recommendation: "Schedule 1-on-1, review workload distribution",
      },
    }),
    prisma.turnoverRisk.create({
      data: {
        employeeId: employees[10].id, riskScore: 0.45, riskLevel: "MEDIUM",
        factors: JSON.stringify(["Market salary gap", "Limited learning opportunities"]),
        recommendation: "Consider training budget increase",
      },
    }),
    prisma.turnoverRisk.create({
      data: {
        employeeId: employees[12].id, riskScore: 0.78, riskLevel: "HIGH",
        factors: JSON.stringify(["Junior with no mentoring", "Unclear expectations"]),
        recommendation: "Assign mentor, create development plan",
      },
    }),
  ]);

  // MODULE 2: Engagement survey
  const survey = await prisma.survey.create({
    data: {
      title: "Q1 2025 Engagement Survey",
      description: "Quarterly employee engagement pulse",
      type: "ENGAGEMENT",
      status: "CLOSED",
      startDate: new Date("2025-01-15"),
      endDate: new Date("2025-01-31"),
      isAnonymous: true,
      createdById: employees[1].id,
    },
  });

  const questions = await Promise.all([
    prisma.surveyQuestion.create({ data: { surveyId: survey.id, text: "How satisfied are you with your role?", type: "RATING", order: 1 } }),
    prisma.surveyQuestion.create({ data: { surveyId: survey.id, text: "How likely are you to recommend this company? (0-10)", type: "ENPS", order: 2 } }),
    prisma.surveyQuestion.create({ data: { surveyId: survey.id, text: "Do you feel your work is valued?", type: "RATING", order: 3 } }),
    prisma.surveyQuestion.create({ data: { surveyId: survey.id, text: "How would you rate leadership communication?", type: "RATING", order: 4 } }),
    prisma.surveyQuestion.create({ data: { surveyId: survey.id, text: "Do you have opportunities for growth?", type: "RATING", order: 5 } }),
    prisma.surveyQuestion.create({ data: { surveyId: survey.id, text: "How is your work-life balance?", type: "RATING", order: 6 } }),
    prisma.surveyQuestion.create({ data: { surveyId: survey.id, text: "What would you improve?", type: "TEXT", order: 7, required: false } }),
  ]);

  // Survey responses (anonymous)
  const enpsScores = [9, 8, 7, 10, 6, 8, 9, 4, 7, 8, 9, 6];
  for (let i = 0; i < 12; i++) {
    const response = await prisma.surveyResponse.create({
      data: { surveyId: survey.id, submittedAt: new Date("2025-01-20") },
    });
    await Promise.all([
      prisma.surveyAnswer.create({ data: { responseId: response.id, questionId: questions[0].id, value: String(3 + Math.floor(Math.random() * 3)) } }),
      prisma.surveyAnswer.create({ data: { responseId: response.id, questionId: questions[1].id, value: String(enpsScores[i]) } }),
      prisma.surveyAnswer.create({ data: { responseId: response.id, questionId: questions[2].id, value: String(3 + Math.floor(Math.random() * 3)) } }),
      prisma.surveyAnswer.create({ data: { responseId: response.id, questionId: questions[3].id, value: String(2 + Math.floor(Math.random() * 4)) } }),
      prisma.surveyAnswer.create({ data: { responseId: response.id, questionId: questions[4].id, value: String(2 + Math.floor(Math.random() * 4)) } }),
      prisma.surveyAnswer.create({ data: { responseId: response.id, questionId: questions[5].id, value: String(3 + Math.floor(Math.random() * 3)) } }),
    ]);
  }

  // Active survey
  await prisma.survey.create({
    data: {
      title: "Q2 2025 Pulse Check",
      description: "Quick pulse on team morale",
      type: "PULSE",
      status: "ACTIVE",
      startDate: new Date("2025-04-01"),
      endDate: new Date("2025-04-15"),
      isAnonymous: true,
      createdById: employees[1].id,
      questions: {
        create: [
          { text: "How are you feeling this week?", type: "RATING", order: 1 },
          { text: "Do you have what you need to do your best work?", type: "RATING", order: 2 },
          { text: "Any concerns to share?", type: "TEXT", order: 3, required: false },
        ],
      },
    },
  });

  // MODULE 3: Skills
  const skills = await Promise.all([
    prisma.skill.create({ data: { name: "TypeScript", category: "TECHNICAL" } }),
    prisma.skill.create({ data: { name: "React", category: "TECHNICAL" } }),
    prisma.skill.create({ data: { name: "Node.js", category: "TECHNICAL" } }),
    prisma.skill.create({ data: { name: "Python", category: "TECHNICAL" } }),
    prisma.skill.create({ data: { name: "SQL", category: "TECHNICAL" } }),
    prisma.skill.create({ data: { name: "System Design", category: "TECHNICAL" } }),
    prisma.skill.create({ data: { name: "Communication", category: "SOFT" } }),
    prisma.skill.create({ data: { name: "Problem Solving", category: "SOFT" } }),
    prisma.skill.create({ data: { name: "Team Management", category: "LEADERSHIP" } }),
    prisma.skill.create({ data: { name: "Strategic Thinking", category: "LEADERSHIP" } }),
    prisma.skill.create({ data: { name: "Product Sense", category: "DOMAIN" } }),
    prisma.skill.create({ data: { name: "UX/UI Design", category: "TECHNICAL" } }),
  ]);

  // Employee skills
  const skillAssignments = [
    { empIdx: 0, skillIdx: 0, level: 5 }, { empIdx: 0, skillIdx: 2, level: 5 }, { empIdx: 0, skillIdx: 5, level: 5 }, { empIdx: 0, skillIdx: 9, level: 4 },
    { empIdx: 2, skillIdx: 0, level: 4 }, { empIdx: 2, skillIdx: 2, level: 5 }, { empIdx: 2, skillIdx: 5, level: 4 }, { empIdx: 2, skillIdx: 8, level: 3 },
    { empIdx: 3, skillIdx: 0, level: 3 }, { empIdx: 3, skillIdx: 1, level: 4 }, { empIdx: 3, skillIdx: 6, level: 3 },
    { empIdx: 4, skillIdx: 0, level: 4 }, { empIdx: 4, skillIdx: 2, level: 4 }, { empIdx: 4, skillIdx: 4, level: 4 }, { empIdx: 4, skillIdx: 7, level: 4 },
    { empIdx: 5, skillIdx: 10, level: 5 }, { empIdx: 5, skillIdx: 6, level: 4 }, { empIdx: 5, skillIdx: 9, level: 3 },
    { empIdx: 7, skillIdx: 11, level: 5 }, { empIdx: 7, skillIdx: 6, level: 4 }, { empIdx: 7, skillIdx: 10, level: 3 },
    { empIdx: 6, skillIdx: 0, level: 2 }, { empIdx: 6, skillIdx: 1, level: 2 },
    { empIdx: 8, skillIdx: 0, level: 2 }, { empIdx: 8, skillIdx: 2, level: 2 }, { empIdx: 8, skillIdx: 4, level: 1 },
  ];
  await Promise.all(
    skillAssignments.map((sa) =>
      prisma.employeeSkill.create({
        data: { employeeId: employees[sa.empIdx].id, skillId: skills[sa.skillIdx].id, level: sa.level },
      })
    )
  );

  // Career ladder
  const ladder = await prisma.careerLadder.create({
    data: {
      name: "Software Engineering",
      description: "Engineering career progression",
      levels: {
        create: [
          { title: "Junior Developer", levelNumber: 1, minSalary: 4000, maxSalary: 7000 },
          { title: "Mid Developer", levelNumber: 2, minSalary: 7000, maxSalary: 12000 },
          { title: "Senior Developer", levelNumber: 3, minSalary: 12000, maxSalary: 17000 },
          { title: "Tech Lead", levelNumber: 4, minSalary: 15000, maxSalary: 22000 },
          { title: "Staff Engineer", levelNumber: 5, minSalary: 20000, maxSalary: 30000 },
        ],
      },
    },
  });

  // MODULE 4: Competencies
  const competencies = await Promise.all([
    prisma.competency.create({ data: { name: "Technical Excellence", category: "TECHNICAL", description: "Quality of technical work and solutions" } }),
    prisma.competency.create({ data: { name: "Collaboration", category: "CORE", description: "Working effectively with others" } }),
    prisma.competency.create({ data: { name: "Communication", category: "CORE", description: "Clear and effective communication" } }),
    prisma.competency.create({ data: { name: "Leadership", category: "LEADERSHIP", description: "Leading and inspiring others" } }),
    prisma.competency.create({ data: { name: "Problem Solving", category: "BEHAVIORAL", description: "Analytical thinking and creative solutions" } }),
    prisma.competency.create({ data: { name: "Initiative", category: "BEHAVIORAL", description: "Proactivity and ownership" } }),
  ]);

  // Review cycle
  const cycle = await prisma.reviewCycle.create({
    data: {
      name: "H2 2024 Performance Review",
      type: "360",
      status: "IN_PROGRESS",
      startDate: new Date("2025-01-01"),
      endDate: new Date("2025-02-28"),
    },
  });

  // Reviews
  const reviewData = [
    { revieweeIdx: 3, reviewerIdx: 3, relationship: "SELF", status: "SUBMITTED", rating: 3.8 },
    { revieweeIdx: 3, reviewerIdx: 2, relationship: "MANAGER", status: "SUBMITTED", rating: 4.0 },
    { revieweeIdx: 3, reviewerIdx: 4, relationship: "PEER", status: "SUBMITTED", rating: 3.5 },
    { revieweeIdx: 4, reviewerIdx: 4, relationship: "SELF", status: "SUBMITTED", rating: 4.2 },
    { revieweeIdx: 4, reviewerIdx: 2, relationship: "MANAGER", status: "SUBMITTED", rating: 4.5 },
    { revieweeIdx: 4, reviewerIdx: 3, relationship: "PEER", status: "PENDING", rating: null },
    { revieweeIdx: 2, reviewerIdx: 2, relationship: "SELF", status: "SUBMITTED", rating: 4.0 },
    { revieweeIdx: 2, reviewerIdx: 0, relationship: "MANAGER", status: "SUBMITTED", rating: 4.3 },
    { revieweeIdx: 2, reviewerIdx: 4, relationship: "DIRECT_REPORT", status: "SUBMITTED", rating: 4.1 },
    { revieweeIdx: 6, reviewerIdx: 6, relationship: "SELF", status: "PENDING", rating: null },
    { revieweeIdx: 6, reviewerIdx: 2, relationship: "MANAGER", status: "PENDING", rating: null },
    { revieweeIdx: 5, reviewerIdx: 5, relationship: "SELF", status: "SUBMITTED", rating: 4.0 },
    { revieweeIdx: 5, reviewerIdx: 9, relationship: "MANAGER", status: "SUBMITTED", rating: 4.2 },
    { revieweeIdx: 7, reviewerIdx: 7, relationship: "SELF", status: "SUBMITTED", rating: 4.5 },
    { revieweeIdx: 7, reviewerIdx: 9, relationship: "MANAGER", status: "SUBMITTED", rating: 4.3 },
  ];

  for (const rd of reviewData) {
    const review = await prisma.review.create({
      data: {
        cycleId: cycle.id,
        revieweeId: employees[rd.revieweeIdx].id,
        reviewerId: employees[rd.reviewerIdx].id,
        relationship: rd.relationship,
        status: rd.status,
        overallRating: rd.rating,
        strengths: rd.rating ? "Strong technical skills, good team player" : null,
        improvements: rd.rating ? "Could improve documentation practices" : null,
        submittedAt: rd.status === "SUBMITTED" ? new Date() : null,
      },
    });

    if (rd.rating) {
      for (const comp of competencies) {
        await prisma.reviewCompetency.create({
          data: {
            reviewId: review.id,
            competencyId: comp.id,
            rating: rd.rating + (Math.random() - 0.5),
            comment: "Good performance in this area",
          },
        });
      }
    }
  }

  // MODULE 5: OKRs
  const objectives = [
    { empIdx: 0, title: "Scale platform to 10k users", type: "COMPANY", status: "ON_TRACK", progress: 65 },
    { empIdx: 2, title: "Improve API response time by 40%", type: "TEAM", status: "ON_TRACK", progress: 70 },
    { empIdx: 3, title: "Deliver new dashboard UI", type: "INDIVIDUAL", status: "AT_RISK", progress: 45 },
    { empIdx: 4, title: "Implement caching layer", type: "INDIVIDUAL", status: "ON_TRACK", progress: 80 },
    { empIdx: 5, title: "Launch mobile app MVP", type: "TEAM", status: "BEHIND", progress: 30 },
    { empIdx: 7, title: "Redesign onboarding flow", type: "INDIVIDUAL", status: "COMPLETED", progress: 100 },
    { empIdx: 6, title: "Complete React certification", type: "INDIVIDUAL", status: "ON_TRACK", progress: 60 },
    { empIdx: 10, title: "Set up CI/CD pipeline", type: "INDIVIDUAL", status: "ON_TRACK", progress: 85 },
  ];

  for (const obj of objectives) {
    const objective = await prisma.objective.create({
      data: {
        employeeId: employees[obj.empIdx].id,
        title: obj.title,
        type: obj.type,
        status: obj.status,
        progress: obj.progress,
        startDate: new Date("2025-01-01"),
        dueDate: new Date("2025-06-30"),
      },
    });

    // Key results for each objective
    const krCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < krCount; i++) {
      const target = 100;
      const current = (obj.progress / 100) * target * (0.8 + Math.random() * 0.4);
      await prisma.keyResult.create({
        data: {
          objectiveId: objective.id,
          title: `Key Result ${i + 1} for ${obj.title.substring(0, 20)}`,
          metricType: "PERCENTAGE",
          currentValue: Math.round(current),
          targetValue: target,
          unit: "%",
          progress: Math.round((current / target) * 100),
        },
      });
    }
  }

  // 9-Box positions
  const nineBoxData = [
    { empIdx: 0, performance: 3, potential: 3 },
    { empIdx: 2, performance: 3, potential: 3 },
    { empIdx: 3, performance: 2, potential: 3 },
    { empIdx: 4, performance: 3, potential: 2 },
    { empIdx: 5, performance: 2, potential: 3 },
    { empIdx: 6, performance: 1, potential: 2 },
    { empIdx: 7, performance: 3, potential: 2 },
    { empIdx: 8, performance: 1, potential: 3 },
    { empIdx: 9, performance: 3, potential: 3 },
    { empIdx: 10, performance: 2, potential: 2 },
  ];
  await Promise.all(
    nineBoxData.map((nb) =>
      prisma.nineBoxPosition.create({
        data: {
          employeeId: employees[nb.empIdx].id,
          performance: nb.performance,
          potential: nb.potential,
          assessedBy: employees[1].id,
        },
      })
    )
  );

  // MODULE 6: Training
  const trainings = await Promise.all([
    prisma.training.create({
      data: { title: "Advanced TypeScript Patterns", type: "ONLINE", provider: "Udemy", duration: 20, cost: 150, skillsCovered: JSON.stringify([skills[0].id]), status: "ACTIVE" },
    }),
    prisma.training.create({
      data: { title: "System Design Masterclass", type: "ONLINE", provider: "Educative", duration: 40, cost: 300, skillsCovered: JSON.stringify([skills[5].id]), status: "ACTIVE" },
    }),
    prisma.training.create({
      data: { title: "Leadership Workshop", type: "WORKSHOP", provider: "Internal", duration: 16, cost: 0, skillsCovered: JSON.stringify([skills[8].id, skills[9].id]), status: "ACTIVE" },
    }),
    prisma.training.create({
      data: { title: "React Advanced Patterns", type: "ONLINE", provider: "Frontend Masters", duration: 12, cost: 200, skillsCovered: JSON.stringify([skills[1].id]), status: "ACTIVE" },
    }),
    prisma.training.create({
      data: { title: "Effective Communication", type: "IN_PERSON", provider: "Dale Carnegie", duration: 8, cost: 500, skillsCovered: JSON.stringify([skills[6].id]), status: "ACTIVE" },
    }),
  ]);

  const enrollments = [
    { trainingIdx: 0, empIdx: 3, status: "COMPLETED", score: 88, pre: 3, post: 4 },
    { trainingIdx: 0, empIdx: 6, status: "IN_PROGRESS", score: null, pre: 2, post: null },
    { trainingIdx: 1, empIdx: 4, status: "COMPLETED", score: 92, pre: 3, post: 4 },
    { trainingIdx: 2, empIdx: 2, status: "COMPLETED", score: 85, pre: 2, post: 4 },
    { trainingIdx: 2, empIdx: 5, status: "ENROLLED", score: null, pre: 2, post: null },
    { trainingIdx: 3, empIdx: 3, status: "IN_PROGRESS", score: null, pre: 3, post: null },
    { trainingIdx: 3, empIdx: 6, status: "ENROLLED", score: null, pre: 1, post: null },
    { trainingIdx: 4, empIdx: 8, status: "COMPLETED", score: 78, pre: 1, post: 3 },
    { trainingIdx: 4, empIdx: 12, status: "ENROLLED", score: null, pre: 1, post: null },
  ];
  await Promise.all(
    enrollments.map((e) =>
      prisma.trainingEnrollment.create({
        data: {
          trainingId: trainings[e.trainingIdx].id,
          employeeId: employees[e.empIdx].id,
          status: e.status,
          score: e.score,
          preSkillLevel: e.pre,
          postSkillLevel: e.post,
          completedAt: e.status === "COMPLETED" ? new Date() : null,
        },
      })
    )
  );

  // MODULE 7: Analytics snapshots (12 months)
  for (let m = 0; m < 12; m++) {
    const date = new Date(2024, m, 1);
    const baseHeadcount = 12 + Math.floor(m / 3);
    await prisma.analyticsSnapshot.create({
      data: {
        date,
        totalHeadcount: baseHeadcount + Math.floor(Math.random() * 2),
        activeEmployees: baseHeadcount - Math.floor(Math.random() * 2),
        newHires: m % 3 === 0 ? 2 : m % 2 === 0 ? 1 : 0,
        terminations: m === 7 || m === 9 ? 1 : 0,
        avgTenure: 400 + m * 30,
        avgSalary: 11000 + m * 100,
        turnoverRate: m === 7 ? 8.3 : m === 9 ? 7.1 : 2 + Math.random() * 3,
        engagementScore: 3.5 + Math.random() * 1.0,
        departmentBreakdown: JSON.stringify({
          [engineering.id]: Math.floor(baseHeadcount * 0.55),
          [product.id]: Math.floor(baseHeadcount * 0.3),
          [hr.id]: Math.floor(baseHeadcount * 0.15),
        }),
      },
    });
  }

  // MODULE 8: 1-on-1s
  const oneOnOneData = [
    { managerIdx: 2, empIdx: 3, status: "COMPLETED", mood: 4, scheduledDaysAgo: 14 },
    { managerIdx: 2, empIdx: 4, status: "COMPLETED", mood: 5, scheduledDaysAgo: 7 },
    { managerIdx: 2, empIdx: 6, status: "COMPLETED", mood: 3, scheduledDaysAgo: 10 },
    { managerIdx: 2, empIdx: 8, status: "SCHEDULED", mood: null, scheduledDaysAgo: -3 },
    { managerIdx: 2, empIdx: 3, status: "SCHEDULED", mood: null, scheduledDaysAgo: -7 },
    { managerIdx: 9, empIdx: 5, status: "COMPLETED", mood: 4, scheduledDaysAgo: 5 },
    { managerIdx: 9, empIdx: 7, status: "SCHEDULED", mood: null, scheduledDaysAgo: -2 },
    { managerIdx: 0, empIdx: 2, status: "COMPLETED", mood: 4, scheduledDaysAgo: 3 },
  ];

  for (const o of oneOnOneData) {
    const scheduledAt = new Date();
    scheduledAt.setDate(scheduledAt.getDate() - o.scheduledDaysAgo);

    const oneOnOne = await prisma.oneOnOne.create({
      data: {
        managerId: employees[o.managerIdx].id,
        employeeId: employees[o.empIdx].id,
        scheduledAt,
        status: o.status,
        mood: o.mood,
        notes: o.status === "COMPLETED" ? "Good discussion about career growth and current projects." : null,
        actionItems: o.status === "COMPLETED" ? JSON.stringify(["Follow up on project timeline", "Schedule training"]) : null,
      },
    });

    if (o.status === "COMPLETED") {
      await prisma.oneOnOneTopic.create({
        data: { oneOnOneId: oneOnOne.id, title: "Project Updates", owner: "EMPLOYEE", completed: true },
      });
      await prisma.oneOnOneTopic.create({
        data: { oneOnOneId: oneOnOne.id, title: "Career Development", owner: "MANAGER", completed: false },
      });
    }
  }

  // Feedback
  const feedbackData = [
    { fromIdx: 2, toIdx: 3, type: "PRAISE", content: "Great job on the dashboard redesign! The attention to detail was impressive.", isPublic: true },
    { fromIdx: 4, toIdx: 2, type: "PRAISE", content: "Excellent code review feedback, it really helped me improve.", isPublic: true },
    { fromIdx: 0, toIdx: 2, type: "PRAISE", content: "Outstanding leadership during the sprint. Team performance improved significantly.", isPublic: true },
    { fromIdx: 5, toIdx: 7, type: "PRAISE", content: "The new UX designs are beautiful. Users love the new onboarding flow!", isPublic: true },
    { fromIdx: 2, toIdx: 6, type: "CONSTRUCTIVE", content: "Consider writing more unit tests for your code. It will help catch bugs early.", isPublic: false },
    { fromIdx: 3, toIdx: 4, type: "PRAISE", content: "The caching implementation was really well thought out. Performance improved a lot!", isPublic: true },
    { fromIdx: 7, toIdx: 11, type: "SUGGESTION", content: "Would love to collaborate more on the design system. Let's sync weekly.", isPublic: false },
    { fromIdx: 1, toIdx: 0, type: "PRAISE", content: "Thank you for supporting the new wellness program initiative.", isPublic: true },
    { fromIdx: 9, toIdx: 5, type: "PRAISE", content: "Excellent product thinking on the mobile app strategy.", isPublic: true },
    { fromIdx: 2, toIdx: 8, type: "CONSTRUCTIVE", content: "Try to break down large tasks into smaller PRs for easier reviews.", isPublic: false },
    { fromIdx: 3, toIdx: 2, type: "PRAISE", content: "Always available to help and mentor. Great tech lead!", isPublic: true },
    { fromIdx: 10, toIdx: 2, type: "SUGGESTION", content: "Could we improve our CI/CD pipeline monitoring? I have some ideas.", isPublic: false },
  ];
  await Promise.all(
    feedbackData.map((f) =>
      prisma.feedback.create({
        data: {
          fromId: employees[f.fromIdx].id,
          toId: employees[f.toIdx].id,
          type: f.type,
          content: f.content,
          isPublic: f.isPublic,
        },
      })
    )
  );

  // MODULE 9: Succession
  const plan1 = await prisma.successionPlan.create({
    data: {
      positionTitle: "CTO",
      departmentId: engineering.id,
      incumbentId: employees[0].id,
      priority: "CRITICAL",
      status: "ACTIVE",
    },
  });
  const plan2 = await prisma.successionPlan.create({
    data: {
      positionTitle: "Product Director",
      departmentId: product.id,
      incumbentId: employees[9].id,
      priority: "HIGH",
      status: "ACTIVE",
    },
  });

  await Promise.all([
    prisma.successionCandidate.create({
      data: { successionPlanId: plan1.id, employeeId: employees[2].id, readiness: "ONE_YEAR", ranking: 1, developmentPlan: "Leadership training, strategic thinking workshops" },
    }),
    prisma.successionCandidate.create({
      data: { successionPlanId: plan1.id, employeeId: employees[4].id, readiness: "TWO_PLUS_YEARS", ranking: 2, developmentPlan: "Management experience, cross-functional projects" },
    }),
    prisma.successionCandidate.create({
      data: { successionPlanId: plan2.id, employeeId: employees[5].id, readiness: "NOW", ranking: 1, developmentPlan: "Executive coaching" },
    }),
    prisma.successionCandidate.create({
      data: { successionPlanId: plan2.id, employeeId: employees[7].id, readiness: "ONE_YEAR", ranking: 2, developmentPlan: "Product strategy certification" },
    }),
  ]);

  // Talent assessments
  await Promise.all([
    prisma.talentAssessment.create({
      data: {
        employeeId: employees[2].id, isHighPotential: true, readiness: "ONE_YEAR",
        strengths: JSON.stringify(["Technical leadership", "Mentoring", "System design"]),
        developmentAreas: JSON.stringify(["Strategic planning", "Executive communication"]),
        assessedBy: employees[1].id,
      },
    }),
    prisma.talentAssessment.create({
      data: {
        employeeId: employees[4].id, isHighPotential: true, readiness: "TWO_PLUS_YEARS",
        strengths: JSON.stringify(["Deep technical skills", "Problem solving"]),
        developmentAreas: JSON.stringify(["Leadership experience", "Cross-team collaboration"]),
        assessedBy: employees[1].id,
      },
    }),
    prisma.talentAssessment.create({
      data: {
        employeeId: employees[5].id, isHighPotential: true, readiness: "NOW",
        strengths: JSON.stringify(["Product vision", "Stakeholder management", "Data-driven decisions"]),
        developmentAreas: JSON.stringify(["Technical depth"]),
        assessedBy: employees[1].id,
      },
    }),
    prisma.talentAssessment.create({
      data: {
        employeeId: employees[8].id, isHighPotential: true, readiness: "TWO_PLUS_YEARS",
        strengths: JSON.stringify(["Learning agility", "Enthusiasm"]),
        developmentAreas: JSON.stringify(["Technical skills", "Project management"]),
        assessedBy: employees[1].id,
      },
    }),
  ]);

  // MODULE 10: Wellbeing check-ins (30 days for 5 employees)
  const wellbeingEmployees = [3, 4, 6, 8, 10];
  for (const empIdx of wellbeingEmployees) {
    for (let d = 0; d < 30; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);

      // Create patterns: employee 6 (Pedro) has increasing stress, employee 8 (Thiago) has low energy
      const isStressed = empIdx === 6;
      const isTired = empIdx === 8;

      const energy = isTired ? Math.max(1, 2 - Math.floor(d / 15)) : 3 + Math.floor(Math.random() * 2);
      const stress = isStressed ? Math.min(5, 3 + Math.floor(d / 10)) : 1 + Math.floor(Math.random() * 3);
      const workload = isStressed ? Math.min(5, 3 + Math.floor(d / 12)) : 2 + Math.floor(Math.random() * 2);
      const balance = isStressed || isTired ? Math.max(1, 3 - Math.floor(d / 15)) : 3 + Math.floor(Math.random() * 2);
      const mood = isStressed ? Math.max(1, 3 - Math.floor(d / 15)) : isTired ? 2 + Math.floor(Math.random() * 2) : 3 + Math.floor(Math.random() * 2);

      const burnoutScore = (
        (5 - energy) * 0.2 +
        stress * 0.25 +
        workload * 0.2 +
        (5 - balance) * 0.2 +
        (5 - mood) * 0.15
      ) / 5;

      await prisma.wellbeingCheckin.create({
        data: {
          employeeId: employees[empIdx].id,
          date,
          energyLevel: energy,
          stressLevel: stress,
          workloadRating: workload,
          sleepQuality: 2 + Math.floor(Math.random() * 3),
          workLifeBalance: balance,
          mood,
          burnoutRiskScore: Math.min(1, Math.max(0, burnoutScore)),
        },
      });
    }
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
