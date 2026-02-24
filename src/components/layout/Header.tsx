"use client";

import { usePathname } from "next/navigation";
import { MobileSidebar } from "@/components/layout/MobileSidebar";
import { UserMenu } from "@/components/layout/UserMenu";

const BREADCRUMB_MAP: Record<string, string> = {
  "/dashboard": "仪表盘概览",
  "/dashboard/patients": "患者管理",
  "/dashboard/reports": "检验单管理",
  "/dashboard/settings": "系统设置",
};

interface HeaderProps {
  userName: string;
  userRole: string;
}

export function Header({ userName, userRole }: HeaderProps) {
  const pathname = usePathname();
  const title = BREADCRUMB_MAP[pathname] ?? "仪表盘";

  return (
    <header className="flex h-14 items-center justify-between border-b bg-white px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <MobileSidebar />
        <h2 className="text-base font-semibold text-slate-800">{title}</h2>
      </div>
      <UserMenu name={userName} role={userRole} />
    </header>
  );
}
