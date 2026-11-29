import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Plus,
  ArrowUpRight,
  FileSpreadsheet,
} from "lucide-react";

export default async function AdminDashboard() {
  await connection();

  const todayStr = new Date().toISOString().split("T")[0];
  const todayDate = new Date(todayStr);

  const [studentCount, teacherCount, classCount, examCount, todayAttendance] = await Promise.all([
    prisma.student.count({ where: { isDeleted: false } }),
    prisma.teacher.count({ where: { isDeleted: false } }),
    prisma.class.count(),
    prisma.exam.count(),
    prisma.attendance.findMany({ where: { date: todayDate } }),
  ]);

  const markedToday = todayAttendance.length;
  const presentToday = todayAttendance.filter((a) => a.status === "PRESENT").length;
  const todayPct = markedToday > 0 ? `${Math.round((presentToday / markedToday) * 100)}%` : "N/A";

  const stats = [
    {
      label: "Total Students",
      value: studentCount,
      sub: "Active enrolled",
      icon: GraduationCap,
      color: "text-indigo-600 bg-indigo-50 border-indigo-100",
    },
    {
      label: "Total Teachers",
      value: teacherCount,
      sub: "Active faculty",
      icon: Users,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    },
    {
      label: "Total Classes",
      value: classCount,
      sub: "Configured grades",
      icon: BookOpen,
      color: "text-violet-600 bg-violet-50 border-violet-100",
    },
    {
      label: "Scheduled Exams",
      value: examCount,
      sub: "Active exams",
      icon: CalendarCheck,
      color: "text-amber-600 bg-amber-50 border-amber-100",
    },
    {
      label: "Today's Attendance",
      value: todayPct,
      sub: markedToday > 0 ? `${presentToday}/${markedToday} present today` : "Not marked yet",
      icon: CheckCircle2,
      color: "text-sky-600 bg-sky-50 border-sky-100",
    },
  ];

  const quickActions = [
    {
      title: "Register & View Students",
      desc: "Enroll new students, view generated Login IDs, and check parent contact details.",
      href: "/admin/students",
      icon: GraduationCap,
    },
    {
      title: "Manage Faculty",
      desc: "Add teachers and review mobile login credentials for classroom staff.",
      href: "/admin/teachers",
      icon: Users,
    },
    {
      title: "Classes, Sections & Subjects",
      desc: "Configure academic grades, sections, and subject mappings.",
      href: "/admin/classes",
      icon: BookOpen,
    },
    {
      title: "Exams & Mark Sheets",
      desc: "Create term examinations and monitor published student results.",
      href: "/admin/exams",
      icon: FileSpreadsheet,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 text-white p-6 md:p-8 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Campus Overview
            </span>
            <h1 className="text-2xl md:text-3xl font-bold mt-1">Welcome back, Administrator</h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl">
              Your campus currently has <strong className="text-white">{studentCount}</strong> active students and{" "}
              <strong className="text-white">{teacherCount}</strong> faculty members across{" "}
              <strong className="text-white">{classCount}</strong> classes.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/admin/students"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Register Student
            </Link>
            <Link
              href="/admin/exams"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-sm font-semibold transition"
            >
              Schedule Exam
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{stat.label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">{stat.value}</p>
                <p className="text-xs text-slate-400 mt-1.5">{stat.sub}</p>
              </div>
              <div className={`p-3 rounded-xl border ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions Grid */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">Quick Management</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-slate-100 text-slate-700 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition">
                      {action.title}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">{action.desc}</p>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 shrink-0 transition" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
