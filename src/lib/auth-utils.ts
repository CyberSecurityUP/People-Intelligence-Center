import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { canAccess } from "./permissions";
import { type Role } from "./constants";

export type SessionContext = {
  userId: string;
  role: Role;
  employeeId: string | null;
};

export async function requireAuth(): Promise<SessionContext> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return {
    userId: session.user.id!,
    role: (session.user as { role: string }).role as Role,
    employeeId: (session.user as { employeeId: string | null }).employeeId,
  };
}

export async function requireModuleAccess(
  module: string,
  action: "view" | "edit" = "view"
): Promise<SessionContext> {
  const ctx = await requireAuth();
  if (!canAccess(ctx.role, module, action)) {
    redirect("/");
  }
  return ctx;
}
