"use client";

import { useEffect, useState } from "react";
import { Save, CheckCircle2 } from "lucide-react";

type Section = { id: string; name: string; class: { name: string } };
type Student = { id: string; rollNumber: string; name: string };

export default function TeacherAttendancePage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [sectionId, setSectionId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [students, setStudents] = useState<Student[]>([]);
  const [statuses, setStatuses] = useState<Record<string, "PRESENT" | "ABSENT" | "LATE">>({});
  const [savedMsg, setSavedMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadAttendance(secId: string, dt: string) {
    const query = new URLSearchParams({ date: dt });
    if (secId) query.set("sectionId", secId);
    const res = await fetch(`/api/teacher/attendance?${query.toString()}`);
    if (!res.ok) return;
    const data = await res.json();
    setSections(data.sections);
    if (!secId && data.sections.length > 0) setSectionId(data.sections[0].id);
    setStudents(data.students);

    const initial: Record<string, "PRESENT" | "ABSENT" | "LATE"> = {};
    data.students.forEach((s: Student) => {
      initial[s.id] = data.records[s.id] || "PRESENT";
    });
    setStatuses(initial);
  }

  useEffect(() => {
    loadAttendance(sectionId, date);
  }, [sectionId, date]);

  function markAllPresent() {
    const updated: Record<string, "PRESENT" | "ABSENT" | "LATE"> = {};
    students.forEach((s) => {
      updated[s.id] = "PRESENT";
    });
    setStatuses(updated);
  }

  async function handleSave() {
    setSavedMsg("");
    setSaving(true);
    const entries = students.map((s) => ({ studentId: s.id, status: statuses[s.id] || "PRESENT" }));
    const res = await fetch("/api/teacher/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sectionId, date, entries }),
    });
    setSaving(false);
    if (res.ok) setSavedMsg("Attendance saved successfully!");
  }

  const presentCount = students.filter((s) => (statuses[s.id] || "PRESENT") === "PRESENT").length;
  const absentCount = students.filter((s) => statuses[s.id] === "ABSENT").length;
  const lateCount = students.filter((s) => statuses[s.id] === "LATE").length;

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Daily Attendance</h1>
          <p className="text-sm text-slate-500 mt-1">Select a class section and date to record student attendance.</p>
        </div>

        {students.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Present: {presentCount}
            </span>
            <span className="px-3 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-200">
              Absent: {absentCount}
            </span>
            <span className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Late: {lateCount}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <select
          value={sectionId}
          onChange={(e) => setSectionId(e.target.value)}
          className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.class.name} - Section {s.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />

        {students.length > 0 && (
          <button
            type="button"
            onClick={markAllPresent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Mark All Present
          </button>
        )}

        <button
          onClick={handleSave}
          disabled={saving || students.length === 0}
          className="sm:ml-auto inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition shadow-sm cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Attendance"}
        </button>
      </div>

      {savedMsg && (
        <div className="p-3.5 text-sm text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">
          {savedMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="block w-full overflow-x-auto md:table text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="p-4">Roll No</th>
              <th className="p-4">Student Name</th>
              <th className="p-4">Attendance Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {students.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-8 text-center text-slate-400">
                  No students in this section.
                </td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-4 font-semibold text-slate-900">{s.rollNumber}</td>
                  <td className="p-4 font-medium text-slate-800">{s.name}</td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      {(["PRESENT", "ABSENT", "LATE"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatuses((prev) => ({ ...prev, [s.id]: st }))}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                            statuses[s.id] === st
                              ? st === "PRESENT"
                                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                                : st === "ABSENT"
                                ? "bg-red-600 text-white border-red-600 shadow-sm"
                                : "bg-amber-500 text-white border-amber-500 shadow-sm"
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
