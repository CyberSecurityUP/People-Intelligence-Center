export const ROLES = {
  ADMIN: "ADMIN",
  HR_MANAGER: "HR_MANAGER",
  TEAM_LEADER: "TEAM_LEADER",
  EMPLOYEE: "EMPLOYEE",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const MODULES = [
  { key: "dashboard", icon: "LayoutDashboard", href: "/" },
  { key: "analytics", icon: "BarChart3", href: "/analytics" },
  { key: "turnover", icon: "TrendingDown", href: "/turnover" },
  { key: "engagement", icon: "Heart", href: "/engagement" },
  { key: "reviews", icon: "ClipboardCheck", href: "/reviews" },
  { key: "performance", icon: "Target", href: "/performance" },
  { key: "career", icon: "GraduationCap", href: "/career" },
  { key: "training", icon: "BookOpen", href: "/training" },
  { key: "communication", icon: "MessageSquare", href: "/communication" },
  { key: "succession", icon: "Users", href: "/succession" },
  { key: "wellbeing", icon: "Smile", href: "/wellbeing" },
  { key: "settings", icon: "Settings", href: "/settings" },
] as const;
