"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function switchLocale() {
    const newLocale = locale === "en" ? "pt" : "en";
    const newPath = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(newPath);
  }

  return (
    <Button variant="ghost" size="sm" onClick={switchLocale} className="gap-1.5">
      <Globe className="h-4 w-4" />
      <span className="uppercase text-xs font-semibold">{locale}</span>
    </Button>
  );
}
