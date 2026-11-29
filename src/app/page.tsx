import Link from "next/link";
import {
  GraduationCap,
  ShieldCheck,
  Users,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  BarChart3,
  Sparkles,
} from "lucide-react";

const portals = [
  {
    title: "Admin Portal",
    desc: "Manage classes, sections, subjects, faculty records, student enrollments, and exam schedules.",
    badge: "Full Control",
    icon: ShieldCheck,
    accent: "bg-indigo-50 text-indigo-600 border-indigo-100",
  },
  {
    title: "Teacher Workspace",
    desc: "Mark daily class attendance and enter subject-wise examination marks in seconds.",
    badge: "Faculty",
    icon: Users,
    accent: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  {
    title: "Student Portal",
    desc: "Track personal attendance percentages, subject grades, and exam performance reports.",
    badge: "Academic View",
    icon: GraduationCap,
    accent: "bg-sky-50 text-sky-600 border-sky-100",
  },
  {
    title: "Parent Access",
    desc: "Stay updated on your child's daily attendance record and published term mark sheets.",
    badge: "Guardian",
    icon: BarChart3,
    accent: "bg-amber-50 text-amber-600 border-amber-100",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-200">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900">SP Public School</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                Campus ERP
              </span>
            </div>
          </div>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition shadow-sm"
          >
            Sign In
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 pt-14 pb-16 sm:pt-20 sm:pb-24 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-indigo-100 shadow-sm text-xs font-semibold text-indigo-700 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Unified School Management & Academic Portal
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Modern Campus Administration,{" "}
              <span className="text-indigo-600">Simplified.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Manage classes, student enrollments, daily attendance, and exam results across four dedicated role-based dashboards in real time.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-200"
              >
                Launch Portal
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-700 font-semibold border border-slate-200 hover:bg-slate-50 transition"
              >
                <BookOpen className="w-4 h-4 text-indigo-600" />
                Try Demo Accounts
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Role-Based Authentication
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Live PostgreSQL Database
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Instant Report Cards
              </span>
            </div>
          </div>
        </section>

        {/* Role Cards Grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="text-center mb-10">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Four Dedicated Portals, One Login</h2>
            <p className="text-sm text-slate-500 mt-1">
              Sign in with your Email, Mobile Number, or Student Roll ID to open your workspace
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {portals.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href="/login"
                  className="group bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-2.5 rounded-xl border ${item.accent}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-500 mt-2 leading-relaxed">{item.desc}</p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center text-xs font-semibold text-indigo-600">
                    Open {item.title}
                    <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 px-4 text-center text-xs text-slate-500">
        SP Public School Academic Management System • Built with Next.js, Prisma & PostgreSQL
      </footer>
    </div>
  );
}
