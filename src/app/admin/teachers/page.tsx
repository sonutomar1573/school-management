"use client";

import { useEffect, useState } from "react";
import { UserPlus, Trash2, Mail, Pencil, Check, X } from "lucide-react";

type Section = { id: string; name: string; class?: { name: string } };
type ClassItem = { id: string; name: string; sections: Section[] };
type Teacher = {
  id: string;
  name: string;
  mobile: string;
  email: string | null;
  subjectSpecialization: string | null;
  assignedSections: { id: string; name: string; class: { name: string } }[];
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState("");

  async function loadData() {
    const [tRes, cRes] = await Promise.all([
      fetch("/api/admin/teachers"),
      fetch("/api/admin/classes"),
    ]);
    if (tRes.ok) setTeachers(await tRes.json());
    if (cRes.ok) setClasses(await cRes.json());
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const res = await fetch("/api/admin/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        mobile,
        email,
        subjectSpecialization: subject,
        sectionId: sectionId || null,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to add teacher");
      return;
    }

    setSuccess(`Added teacher ${name} (Login ID: ${mobile}, Email: ${email})`);
    setName("");
    setMobile("");
    setEmail("");
    setSubject("");
    setSectionId("");
    loadData();
  }

  async function handleSaveEmail(teacherId: string) {
    setError("");
    setSuccess("");

    const res = await fetch("/api/admin/teachers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: teacherId, email: editEmail }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update email");
      return;
    }

    setEditingId(null);
    setSuccess("Teacher email ID updated.");
    loadData();
  }

  async function handleRemoveTeacher(teacher: Teacher) {
    if (!window.confirm(`Remove teacher "${teacher.name}" (${teacher.mobile}) from the portal?`)) {
      return;
    }

    setError("");
    setSuccess("");
    setRemovingId(teacher.id);

    const res = await fetch(`/api/admin/teachers?id=${teacher.id}`, {
      method: "DELETE",
    });

    setRemovingId(null);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to remove teacher");
      return;
    }

    setSuccess(`Removed teacher ${teacher.name}.`);
    loadData();
  }

  return (
    <div className="max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Teacher Management</h1>
        <p className="text-sm text-slate-500 mt-1">
          Register faculty accounts, manage email IDs for OTP password resets, or remove access.
        </p>
      </div>

      {error && (
        <div className="p-3.5 text-sm text-red-700 bg-red-50 rounded-xl border border-red-200">{error}</div>
      )}
      {success && (
        <div className="p-3.5 text-sm text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">{success}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <h2 className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-4">
          Add New Teacher (Default Password: Teacher@123)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Teacher Name"
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="Mobile (Login ID)"
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Teacher Email ID (for OTP)"
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject (e.g., Maths)"
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Assign Class Teacher (Optional)</option>
            {classes.map((cls) =>
              cls.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {cls.name} - Section {sec.name}
                </option>
              ))
            )}
          </select>
        </div>
        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> Add Teacher
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="block w-full overflow-x-auto md:table text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Mobile (Login ID)</th>
              <th className="p-4">Email ID (OTP)</th>
              <th className="p-4">Subject</th>
              <th className="p-4">Class Teacher Of</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-800">
            {teachers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">No teachers added yet.</td>
              </tr>
            ) : (
              teachers.map((t) => (
                <tr key={t.id} className="hover:bg-indigo-50/40 transition">
                  <td className="p-4 font-medium text-slate-900">{t.name}</td>
                  <td className="p-4 font-mono text-xs">{t.mobile}</td>
                  <td className="p-4">
                    {editingId === t.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          placeholder="teacher@gmail.com"
                          className="px-2.5 py-1 text-xs border border-indigo-300 rounded-lg text-slate-900 w-44 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEmail(t.id)}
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
                        {t.email ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                            <Mail className="w-3.5 h-3.5 text-indigo-500" />
                            {t.email}
                          </span>
                        ) : (
                          <span className="text-xs text-amber-600 font-medium">Not set</span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(t.id);
                            setEditEmail(t.email || "");
                          }}
                          className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                          title="Edit Email ID"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="p-4">{t.subjectSpecialization || "-"}</td>
                  <td className="p-4">
                    {t.assignedSections.length > 0
                      ? t.assignedSections.map((s) => `${s.class.name} (${s.name})`).join(", ")
                      : "-"}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      disabled={removingId === t.id}
                      onClick={() => handleRemoveTeacher(t)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200/80 rounded-lg transition disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {removingId === t.id ? "Removing..." : "Remove"}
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
