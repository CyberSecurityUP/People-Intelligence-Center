"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { canAccess } from "@/lib/permissions";
import { MODULES, type Role } from "@/lib/constants";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LayoutDashboard,
  BarChart3,
  TrendingDown,
  Heart,
  ClipboardCheck,
  Target,
  GraduationCap,
  BookOpen,
  MessageSquare,
  Users,
  Smile,
  Settings,
  Brain,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard,
  BarChart3,
  TrendingDown,
  Heart,
  ClipboardCheck,
  Target,
  GraduationCap,
  BookOpen,
  MessageSquare,
  Users,
  Smile,
  Settings,
};

export function Sidebar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [collapsed, setCollapsed] = useState(false);

  const role = (session?.user?.role as Role) || "EMPLOYEE";

  const filteredModules = MODULES.filter((m) => canAccess(role, m.key));

  return (
    <aside
      className={cn(
        "flex h-screen flex-col border-r bg-card transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-16 items-center justify-between border-b px-4">
        {!collapsed && (
          <Link href={`/${locale}`} className="flex items-center gap-2">
            <Brain className="h-7 w-7 text-primary" />
            <span className="text-lg font-bold">PIC</span>
          </Link>
        )}
        {collapsed && (
          <Brain className="h-7 w-7 text-primary mx-auto" />
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn("h-8 w-8", collapsed && "mx-auto mt-0")}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </Button>
      </div>

      <ScrollArea className="flex-1 py-2">
        <nav className="space-y-1 px-2">
          {filteredModules.map((module) => {
            const Icon = ICON_MAP[module.icon];
            const href = `/${locale}${module.href}`;
            const isActive =
              module.href === "/"
                ? pathname === `/${locale}` || pathname === `/${locale}/`
                : pathname.startsWith(`/${locale}${module.href}`);

            return (
              <Link
                key={module.key}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  collapsed && "justify-center px-2"
                )}
                title={collapsed ? t(module.key as string) : undefined}
              >
                {Icon && <Icon className="h-5 w-5 shrink-0" />}
                {!collapsed && <span>{t(module.key as string)}</span>}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>
    </aside>
  );
}
