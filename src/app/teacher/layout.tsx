import Link from "next/link";
import { GraduationCap, ExternalLink } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import TeacherSidebarNav from "@/components/TeacherSidebarNav";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Dark Slate Sidebar */}
      <aside className="w-full md:w-64 shrink-0 bg-slate-900 text-slate-100 flex flex-col justify-between p-4 border-b md:border-b-0 md:border-r border-slate-800">
        <div>
          <div className="flex items-center gap-3 px-2 py-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white leading-tight">SP Public School</h1>
              <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-300 mt-0.5">
                Teacher Workspace
              </p>
            </div>
          </div>

          <TeacherSidebarNav />
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 space-y-2.5">
          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <span>Public Landing Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/forgot-password"
            className="flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <span>Change Password (OTP)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <div className="bg-white rounded-xl p-1 shadow-sm">
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200/80 px-4 md:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-medium text-slate-600">Faculty Portal • Academic Session</span>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
            Teacher
          </span>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-y-auto min-w-0 overflow-x-hidden">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
