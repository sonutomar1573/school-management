import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import {
  Users,
  BookOpen,
  ClipboardCheck,
  FileEdit,
  Award,
  ArrowRight,
} from "lucide-react";

export default async function TeacherDashboard() {
  const session = await getSession();
  const teacher = await prisma.teacher.findUnique({
    where: { userId: session?.userId },
    include: {
      assignedSections: {
        include: {
          class: true,
          _count: { select: { students: { where: { isDeleted: false } } } },
        },
      },
    },
  });

  const totalAssignedClasses = teacher?.assignedSections.length || 0;
  const totalStudents =
    teacher?.assignedSections.reduce((sum, sec) => sum + sec._count.students, 0) || 0;

  return (
    <div className="space-y-8">
      {/* Hero Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-6 md:p-8 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Faculty Overview
            </span>
            <h1 className="text-2xl md:text-3xl font-bold mt-1">
              Welcome back, {teacher?.name || "Teacher"}
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl">
              Manage daily student attendance and subject-wise examination marks across your assigned classes.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/teacher/attendance"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-semibold transition shadow-sm"
            >
              <ClipboardCheck className="w-4 h-4" />
              Mark Attendance
            </Link>
            <Link
              href="/teacher/marks"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-sm font-semibold transition"
            >
              <FileEdit className="w-4 h-4" />
              Enter Marks
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Assigned Sections</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{totalAssignedClasses}</p>
            <p className="text-xs text-slate-400 mt-1">Class teacher duties</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Students</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{totalStudents}</p>
            <p className="text-xs text-slate-400 mt-1">Across assigned classes</p>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Specialization</p>
            <p className="text-xl font-bold text-slate-900 mt-2 truncate max-w-[180px]">
              {teacher?.subjectSpecialization || "General Faculty"}
            </p>
            <p className="text-xs text-slate-400 mt-1">Mobile: {teacher?.mobile || "-"}</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Assigned Classes */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">Assigned Classes & Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teacher?.assignedSections.length ? (
            teacher.assignedSections.map((sec) => (
              <div
                key={sec.id}
                className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
                      Class Teacher
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-2">
                      {sec.class.name} — Section {sec.name}
                    </h3>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {sec._count.students} Active Student{sec._count.students === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2.5">
                  <Link
                    href="/teacher/attendance"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition"
                  >
                    Mark Attendance
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/teacher/marks"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200 transition"
                  >
                    Enter Marks
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="md:col-span-2 bg-white p-8 rounded-2xl border border-slate-200/80 text-center">
              <p className="text-sm font-medium text-slate-700">No class teacher sections assigned yet.</p>
              <p className="text-xs text-slate-500 mt-1">
                Ask the Administrator to assign a class section to your profile, or open Enter Marks if subjects are configured.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
