import { type Role, ROLES } from "./constants";

type Permission = {
  view: Role[];
  edit: Role[];
};

const ALL_ROLES: Role[] = [ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE];

const PERMISSIONS: Record<string, Permission> = {
  dashboard:     { view: ALL_ROLES, edit: [ROLES.ADMIN] },
  analytics:     { view: [ROLES.ADMIN, ROLES.HR_MANAGER], edit: [ROLES.ADMIN] },
  turnover:      { view: [ROLES.ADMIN, ROLES.HR_MANAGER], edit: [ROLES.ADMIN, ROLES.HR_MANAGER] },
  engagement:    { view: [ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.TEAM_LEADER], edit: [ROLES.ADMIN, ROLES.HR_MANAGER] },
  reviews:       { view: ALL_ROLES, edit: [ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.TEAM_LEADER] },
  performance:   { view: ALL_ROLES, edit: [ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.TEAM_LEADER] },
  career:        { view: ALL_ROLES, edit: [ROLES.ADMIN, ROLES.HR_MANAGER] },
  training:      { view: ALL_ROLES, edit: [ROLES.ADMIN, ROLES.HR_MANAGER] },
  communication: { view: ALL_ROLES, edit: ALL_ROLES },
  succession:    { view: [ROLES.ADMIN, ROLES.HR_MANAGER], edit: [ROLES.ADMIN, ROLES.HR_MANAGER] },
  wellbeing:     { view: ALL_ROLES, edit: ALL_ROLES },
  settings:      { view: [ROLES.ADMIN], edit: [ROLES.ADMIN] },
};

export function canAccess(role: Role, module: string, action: "view" | "edit" = "view"): boolean {
  const perm = PERMISSIONS[module];
  if (!perm) return false;
  return perm[action].includes(role);
}

export function getAccessibleModules(role: Role): string[] {
  return Object.entries(PERMISSIONS)
    .filter(([, perm]) => perm.view.includes(role))
    .map(([key]) => key);
}
