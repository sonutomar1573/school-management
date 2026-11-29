"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ClipboardCheck, FileEdit } from "lucide-react";

const navItems = [
  { href: "/teacher", label: "My Dashboard", icon: LayoutDashboard },
  { href: "/teacher/attendance", label: "Daily Attendance", icon: ClipboardCheck },
  { href: "/teacher/marks", label: "Enter Marks", icon: FileEdit },
];

export default function TeacherSidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-1.5 md:block md:space-y-1.5">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition ${
              isActive
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
