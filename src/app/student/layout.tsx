import Link from "next/link";
import { GraduationCap, Home } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-none">SP Public School</h1>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 mt-1">
              Student Portal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 rounded-xl hover:bg-slate-100 transition"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <Link href="/forgot-password" className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 rounded-xl hover:bg-slate-100 transition">
            Change Password
          </Link>
          <div className="w-28 sm:w-32">
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8 min-w-0 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
