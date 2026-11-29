"use client";

import { useEffect, useState } from "react";
import { UserPlus, Trash2, Mail, Pencil, Check, X } from "lucide-react";

type Section = { id: string; name: string };
type ClassItem = { id: string; name: string; sections: Section[] };
type Student = {
  id: string;
  rollNumber: string;
  name: string;
  email: string | null;
  user: { identifier: string };
  class: { name: string };
  section: { name: string };
  parent: { name: string; mobile: string };
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentMobile, setParentMobile] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState("");

  async function loadData() {
    const [sRes, cRes] = await Promise.all([
      fetch("/api/admin/students"),
      fetch("/api/admin/classes"),
    ]);
    if (sRes.ok) setStudents(await sRes.json());
    if (cRes.ok) setClasses(await cRes.json());
  }

  useEffect(() => {
    loadData();
  }, []);

  const selectedClass = classes.find((c) => c.id === classId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, rollNumber, classId, sectionId, parentName, parentMobile }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to register student");
      return;
    }

    setSuccess(`Registered! Student Login ID: ${data.studentLoginId} (Pass: Student@123) | Email: ${email}`);
    setName("");
    setEmail("");
    setRollNumber("");
    setParentName("");
    setParentMobile("");
    loadData();
  }

  async function handleSaveEmail(studentId: string) {
    setError("");
    setSuccess("");

    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: studentId, email: editEmail }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update email");
      return;
    }

    setEditingId(null);
    setSuccess("Student email ID updated.");
    loadData();
  }

  async function handleRemoveStudent(student: Student) {
    if (!window.confirm(`Remove student "${student.name}" (${student.user.identifier}) from the portal?`)) {
      return;
    }

    setError("");
    setSuccess("");
    setRemovingId(student.id);

    const res = await fetch(`/api/admin/students?id=${student.id}`, {
      method: "DELETE",
    });

    setRemovingId(null);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to remove student");
      return;
    }

    setSuccess(`Removed student ${student.name}.`);
    loadData();
  }

  return (
    <div className="max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Management</h1>
        <p className="text-sm text-slate-500 mt-1">
          Enroll students, manage their email IDs for OTP password resets, or remove student access.
        </p>
      </div>

      {error && (
        <div className="p-3.5 text-sm text-red-700 bg-red-50 rounded-xl border border-red-200">{error}</div>
      )}
      {success && (
        <div className="p-3.5 text-sm text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">{success}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <h2 className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-4">Register New Student</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Student Full Name"
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Student Email ID (for OTP)"
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            required
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setSectionId("");
            }}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            required
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            disabled={!classId}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm bg-white disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Section</option>
            {selectedClass?.sections.map((s) => (
              <option key={s.id} value={s.id}>Section {s.name}</option>
            ))}
          </select>
          <input
            type="text"
            required
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            placeholder="Roll Number (e.g., 1, 2)"
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            required
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
            placeholder="Parent Name"
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            required
            value={parentMobile}
            onChange={(e) => setParentMobile(e.target.value)}
            placeholder="Parent Mobile (Parent Login ID)"
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 md:col-span-2"
          />
        </div>
        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> Register Student
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="block w-full overflow-x-auto md:table text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="p-4">Roll No</th>
              <th className="p-4">Student Name</th>
              <th className="p-4">Class / Section</th>
              <th className="p-4">Student Login ID</th>
              <th className="p-4">Email ID (OTP)</th>
              <th className="p-4">Parent & Mobile</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-800">
            {students.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">No students registered yet.</td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id} className="hover:bg-indigo-50/40 transition">
                  <td className="p-4 font-semibold">{s.rollNumber}</td>
                  <td className="p-4 font-medium text-slate-900">{s.name}</td>
                  <td className="p-4">{s.class.name} - {s.section.name}</td>
                  <td className="p-4">
                    <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {s.user.identifier}
                    </span>
                  </td>
                  <td className="p-4">
                    {editingId === s.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          placeholder="student@gmail.com"
                          className="px-2.5 py-1 text-xs border border-indigo-300 rounded-lg text-slate-900 w-44 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEmail(s.id)}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                          title="Save Email"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-1.5 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {s.email ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                            <Mail className="w-3.5 h-3.5 text-indigo-500" />
                            {s.email}
                          </span>
                        ) : (
                          <span className="text-xs text-amber-600 font-medium">Not set</span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(s.id);
                            setEditEmail(s.email || "");
                          }}
                          className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                          title="Edit Email ID"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="p-4">{s.parent.name} ({s.parent.mobile})</td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      disabled={removingId === s.id}
                      onClick={() => handleRemoveStudent(s)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200/80 rounded-lg transition disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {removingId === s.id ? "Removing..." : "Remove"}
                    </button>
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
