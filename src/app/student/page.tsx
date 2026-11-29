import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import StudentReportView from "@/components/StudentReportView";
import StudentFeesSection from "@/components/StudentFeesSection";
import { GraduationCap, CheckCircle2, FileSpreadsheet, Phone } from "lucide-react";

export default async function StudentDashboard() {
  const session = await getSession();

  const student = await prisma.student.findUnique({
    where: { userId: session?.userId },
    include: {
      class: true,
      section: true,
      parent: true,
      attendance: { orderBy: { date: "desc" } },
      marks: { include: { exam: true, subject: true } },
    },
  });

  if (!student) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500">
        Student record not found.
      </div>
    );
  }

  const totalDays = student.attendance.length;
  const presentDays = student.attendance.filter((a) => a.status === "PRESENT").length;
  const attendancePct = totalDays > 0 ? `${Math.round((presentDays / totalDays) * 100)}%` : "N/A";

  return (
    <div className="space-y-8">
      {/* Student Profile Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-sky-900 text-white p-6 md:p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300 bg-white/10 px-3 py-1 rounded-full">
              <GraduationCap className="w-3.5 h-3.5" />
              {student.class.name} • Section {student.section.name}
            </span>
            <h2 className="text-2xl md:text-3xl font-bold mt-2">{student.name}</h2>
            <p className="text-sm text-slate-300 mt-1">
              Roll Number: <strong className="text-white">{student.rollNumber}</strong> • Guardian:{" "}
              <strong className="text-white">{student.parent.name}</strong>
            </p>
          </div>

          <div className="bg-white/10 border border-white/15 rounded-2xl px-5 py-3.5 backdrop-blur-sm">
            <p className="text-xs uppercase tracking-wider text-sky-200">Overall Attendance</p>
            <p className="text-2xl font-bold mt-0.5">{attendancePct}</p>
            <p className="text-xs text-slate-300 mt-0.5">
              {presentDays} of {totalDays} days present
            </p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Attendance Rate</p>
            <p className="text-2xl font-bold text-slate-900 mt-1.5">{attendancePct}</p>
            <p className="text-xs text-slate-400 mt-1">{totalDays} recorded days</p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Exam Entries</p>
            <p className="text-2xl font-bold text-slate-900 mt-1.5">{student.marks.length}</p>
            <p className="text-xs text-slate-400 mt-1">Subject marks recorded</p>
          </div>
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Guardian Contact</p>
            <p className="text-lg font-bold text-slate-900 mt-1.5">{student.parent.mobile}</p>
            <p className="text-xs text-slate-400 mt-1">{student.parent.name}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
            <Phone className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Detailed Attendance & Mark Sheet */}
      <StudentFeesSection studentId={student.id} studentName={student.name} classLabel={`${student.class.name}-${student.section.name}`} />

      <StudentReportView student={student} />
    </div>
  );
}
