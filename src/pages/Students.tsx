import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudents, useCreateStudent, useUpdateStudent, useDeleteStudent, useStudentResults, useCreateResult, useUpdateResult, useDeleteResult, useCourses } from '../hooks/useData'
import { useAuth } from '../hooks/useAuth'
import { gradeColor, calcGPA, calcGrade, barColor } from '../utils/grades'
import Papa from 'papaparse'
import {
  Users, Search, Plus, Eye, Edit2, Trash2, X, Upload, Download,
  ChevronLeft, ChevronRight, Mail, Phone, MapPin, Calendar,
  FileText, TrendingUp, Award, BookOpen, Save, CheckCircle,
  AlertCircle, Send, ArrowLeft
} from 'lucide-react'
import type { Student, Result } from '../types'

// ── Shared UI helpers ──────────────────────────────────────────────────
export function Modal({ title, onClose, children, wide = false }: any) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto`}>
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}
export const Inp = ({ label, value, onChange, type = 'text', required = false, placeholder = '', disabled = false }: any) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <input type={type} value={value} onChange={e => onChange(e.target.value)} required={required}
      placeholder={placeholder} disabled={disabled}
      className={`w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${disabled ? 'bg-gray-50 text-gray-400' : ''}`} />
  </div>
)
export const Sel = ({ label, value, onChange, children }: any) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <select value={value} onChange={e => onChange(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
      {children}
    </select>
  </div>
)
const G2 = ({ children }: any) => <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
const Sec = ({ title }: any) => <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3 mt-1">{title}</p>

const statusBadgeClass = (s: string) =>
  s === 'active' ? 'bg-green-100 text-green-700' : s === 'graduated' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'

const PER = 10

// ── Main Students Page ─────────────────────────────────────────────────
export default function Students() {
  const { role, profile } = useAuth()
  const [search, setSearch] = useState('')
  const [statusF, setStatusF] = useState('all')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState<'add' | 'edit' | null>(null)
  const [editing, setEditing] = useState<Student | null>(null)
  const [selected, setSelected] = useState<Student | null>(null)
  const [showCSV, setShowCSV] = useState(false)
  const [activePane, setActivePane] = useState<'info' | 'results'>('info')

  const { data: students = [], isLoading } = useStudents(search, statusF)
  const create = useCreateStudent()
  const update = useUpdateStudent()
  const del = useDeleteStudent()

  const total = students.length
  const pages = Math.ceil(total / PER)
  const rows = students.slice((page - 1) * PER, page * PER)

  const exportCSV = () => {
    const csv = Papa.unparse(students.map(s => ({
      'Enrollment No': s.enrollment_number, 'First Name': s.first_name, 'Last Name': s.last_name,
      'Email': s.email, 'Phone': s.phone ?? '', 'City': s.city ?? '', 'Country': s.country ?? '',
      'Status': s.status, 'Admission Date': s.admission_date
    })))
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'students.csv' })
    a.click()
  }

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    Papa.parse(file, {
      header: true, skipEmptyLines: true,
      complete: async (res) => {
        for (const row of res.data as any[]) {
          try {
            await create.mutateAsync({
              enrollment_number: row['Enrollment No'] || row.enrollment_number,
              first_name: row['First Name'] || row.first_name,
              last_name: row['Last Name'] || row.last_name,
              email: row['Email'] || row.email,
              phone: row['Phone'] || null,
              city: row['City'] || null,
              country: row['Country'] || 'Pakistan',
              status: row['Status'] || 'active',
            })
          } catch { /* skip duplicate */ }
        }
        setShowCSV(false)
        alert(`Imported ${res.data.length} students successfully!`)
      }
    })
  }

  const handleEdit = (s: Student) => { setEditing(s); setModal('edit') }
  const handleDelete = async (id: string) => {
    if (!confirm('Delete this student and all their results? This cannot be undone.')) return
    await del.mutateAsync(id)
    if (selected?.id === id) setSelected(null)
  }

  const handleSave = async (data: any) => {
    if (editing) {
      const updated = await update.mutateAsync({ id: editing.id, updates: data })
      if (selected?.id === editing.id) setSelected(updated)
    } else {
      await create.mutateAsync(data)
    }
    setModal(null); setEditing(null)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" /> Students
          </h1>
          <p className="text-gray-500 text-sm">{total} total students</p>
        </div>
        {role !== 'student' && (
          <div className="flex flex-wrap gap-2">
            <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
              <Download className="w-4 h-4" /> Export CSV
            </button>
            <button onClick={() => setShowCSV(true)} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
              <Upload className="w-4 h-4" /> Import CSV
            </button>
            <button onClick={() => { setEditing(null); setModal('add') }}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
              <Plus className="w-4 h-4" /> Add Student
            </button>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search by name, enrollment number, or email..."
            className="w-full pl-9 pr-9 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-gray-400" /></button>}
        </div>
        <select value={statusF} onChange={e => { setStatusF(e.target.value); setPage(1) }}
          className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="graduated">Graduated</option>
        </select>
      </div>

      {/* Split layout: table + detail panel */}
      <div className={`flex gap-5 ${selected ? 'flex-col xl:flex-row' : ''}`}>
        {/* Table */}
        <div className={`bg-white border border-gray-200 rounded-xl overflow-hidden ${selected ? 'xl:w-1/2' : 'w-full'}`}>
          {isLoading ? (
            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center py-20 text-gray-400">
              <Users className="w-12 h-12 mb-3 text-gray-200" /><p className="font-medium">No students found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Student', 'Enroll No', 'City', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map(s => (
                  <tr key={s.id} onClick={() => { setSelected(s); setActivePane('info') }}
                    className={`cursor-pointer transition ${selected?.id === s.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold flex-shrink-0">
                          {s.first_name[0]}{s.last_name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{s.first_name} {s.last_name}</p>
                          <p className="text-xs text-gray-400">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{s.enrollment_number}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{s.city ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${statusBadgeClass(s.status)}`}>{s.status}</span>
                    </td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <Link
                          to={`/students/${s.id}`}
                          onClick={e => e.stopPropagation()}
                          title="Open full detail page"
                          className="p-1.5 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {role !== 'student' && (
                          <button onClick={() => handleEdit(s)} title="Edit" className="p-1.5 hover:bg-green-50 rounded-lg text-gray-400 hover:text-green-600"><Edit2 className="w-4 h-4" /></button>
                        )}
                        {role === 'admin' && (
                          <button onClick={() => handleDelete(s.id)} title="Delete" className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
              <p className="text-sm text-gray-500">Showing {(page - 1) * PER + 1}–{Math.min(page * PER, total)} of {total}</p>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"><ChevronLeft className="w-4 h-4" /></button>
                {Array.from({ length: Math.min(pages, 5) }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-lg text-sm ${p === page ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>{p}</button>
                ))}
                <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="p-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="xl:w-1/2 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
            {/* Panel header */}
            <div className="border-b border-gray-200 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                  {selected.first_name[0]}{selected.last_name[0]}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selected.first_name} {selected.last_name}</p>
                  <p className="text-xs font-mono text-gray-500">{selected.enrollment_number}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/students/${selected.id}`}
                  className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Eye className="w-3 h-3" /> Full Detail
                </Link>
                {role !== 'student' && (
                  <button onClick={() => handleEdit(selected)} className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                )}
                <button onClick={() => setSelected(null)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4 text-gray-400" /></button>
              </div>
            </div>

            {/* Pane tabs */}
            <div className="flex border-b border-gray-200">
              {(['info', 'results'] as const).map(p => (
                <button key={p} onClick={() => setActivePane(p)}
                  className={`flex-1 py-2.5 text-sm font-medium capitalize transition ${activePane === p ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
                  {p === 'info' ? 'Student Info' : 'Results & Grades'}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-auto p-5">
              {activePane === 'info' ? (
                <StudentInfoPane student={selected} />
              ) : (
                <StudentResultsPane student={selected} profile={profile} role={role} />
              )}
            </div>
          </div>
        )}
      </div>

      {/* CSV Import Modal */}
      {showCSV && (
        <Modal title="Import Students from CSV" onClose={() => setShowCSV(false)}>
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              <p className="font-semibold mb-1">Required CSV columns:</p>
              <p className="font-mono text-xs">Enrollment No, First Name, Last Name, Email, Phone, City, Country, Status</p>
            </div>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition">
              <Upload className="w-8 h-8 text-gray-400 mb-2" />
              <span className="text-sm text-gray-600 font-medium">Click to upload CSV file</span>
              <input type="file" accept=".csv" className="hidden" onChange={handleCSVImport} />
            </label>
          </div>
        </Modal>
      )}

      {/* Add / Edit Modal */}
      {modal && (
        <StudentFormModal
          student={editing}
          onClose={() => { setModal(null); setEditing(null) }}
          onSave={handleSave}
          isLoading={create.isPending || update.isPending}
        />
      )}
    </div>
  )
}

// ── Student Info Pane ──────────────────────────────────────────────────
function StudentInfoPane({ student: s }: { student: Student }) {
  const rows = [
    ['Email', s.email], ['Phone', s.phone ?? '—'], ['City', s.city ?? '—'],
    ['State', s.state ?? '—'], ['Country', s.country ?? '—'],
    ['Postal Code', s.postal_code ?? '—'],
    ['Date of Birth', s.date_of_birth ? new Date(s.date_of_birth).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'],
    ['Admission', new Date(s.admission_date).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })],
    ['Status', s.status],
  ]
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Personal details</p>
        <dl className="space-y-2.5">
          {rows.map(([l, v]) => (
            <div key={l} className="flex items-start justify-between gap-4">
              <dt className="text-sm text-gray-500 flex-shrink-0 w-28">{l}</dt>
              <dd className={`text-sm font-medium text-gray-900 text-right capitalize ${l === 'Email' ? 'lowercase' : ''}`}>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {s.address && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Address</p>
          <p className="text-sm text-gray-700">{[s.address, s.city, s.state, s.postal_code, s.country].filter(Boolean).join(', ')}</p>
        </div>
      )}
      {(s.guardian_name || s.guardian_phone) && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Guardian</p>
          <dl className="space-y-1.5">
            {s.guardian_name && <div className="flex justify-between"><dt className="text-sm text-gray-500">Name</dt><dd className="text-sm font-medium text-gray-900">{s.guardian_name}</dd></div>}
            {s.guardian_phone && <div className="flex justify-between"><dt className="text-sm text-gray-500">Phone</dt><dd className="text-sm font-medium text-gray-900">{s.guardian_phone}</dd></div>}
          </dl>
        </div>
      )}
    </div>
  )
}

// ── Student Results Pane (add + view results) ──────────────────────────
function StudentResultsPane({ student, profile, role }: { student: Student; profile: any; role: any }) {
  const { data: results = [], isLoading } = useStudentResults(student.id)
  const { data: courses = [] } = useCourses()
  const createResult = useCreateResult()
  const updateResult = useUpdateResult()
  const deleteResult = useDeleteResult()

  const [showForm, setShowForm] = useState(false)
  const [editingResult, setEditingResult] = useState<Result | null>(null)
  const [form, setForm] = useState({ course_id: '', marks_obtained: '', max_marks: '100', exam_date: new Date().toISOString().split('T')[0], remarks: '', published: false })
  const setF = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }))

  const pct = form.marks_obtained && form.max_marks
    ? (parseFloat(form.marks_obtained) / parseFloat(form.max_marks)) * 100 : null

  const openAdd = () => {
    setEditingResult(null)
    setForm({ course_id: '', marks_obtained: '', max_marks: '100', exam_date: new Date().toISOString().split('T')[0], remarks: '', published: false })
    setShowForm(true)
  }

  const openEdit = (r: Result) => {
    setEditingResult(r)
    setForm({ course_id: r.course_id, marks_obtained: r.marks_obtained?.toString() ?? '', max_marks: r.max_marks?.toString() ?? '100', exam_date: r.exam_date ?? '', remarks: r.remarks ?? '', published: r.published })
    setShowForm(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = { student_id: student.id, course_id: form.course_id, marks_obtained: parseFloat(form.marks_obtained), max_marks: parseInt(form.max_marks), exam_date: form.exam_date || null, remarks: form.remarks || null, published: form.published, created_by: profile?.id }
    try {
      if (editingResult) {
        await updateResult.mutateAsync({ id: editingResult.id, updates: payload })
      } else {
        await createResult.mutateAsync(payload)
      }
      setShowForm(false); setEditingResult(null)
    } catch (err: any) {
      alert(err.message?.includes('unique') ? 'Result already exists for this student + course.' : 'Error: ' + err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this result?')) return
    await deleteResult.mutateAsync(id)
  }

  const handlePublish = async (id: string) => {
    await updateResult.mutateAsync({ id, updates: { published: true } })
  }

  // Stats
  const avgGPA = results.length ? (results.reduce((a, r) => a + (r.gpa ?? 0), 0) / results.length).toFixed(2) : '—'
  const passing = results.filter(r => (r.percentage ?? 0) >= 50).length

  return (
    <div className="space-y-4">
      {/* Mini stats */}
      <div className="grid grid-cols-3 gap-3">
        {[['Courses', results.length, 'bg-blue-50 text-blue-700'], ['Avg GPA', avgGPA, 'bg-purple-50 text-purple-700'], ['Passing', passing, 'bg-green-50 text-green-700']].map(([l, v, c]) => (
          <div key={String(l)} className={`rounded-xl p-3 text-center ${c}`}>
            <p className="text-xl font-bold">{v}</p>
            <p className="text-xs font-medium mt-0.5">{l}</p>
          </div>
        ))}
      </div>

      {/* Add Result button */}
      {role !== 'student' && !showForm && (
        <button onClick={openAdd} className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-blue-300 rounded-xl text-blue-600 text-sm font-medium hover:bg-blue-50 transition">
          <Plus className="w-4 h-4" /> Add Result for {student.first_name}
        </button>
      )}

      {/* Inline Result Form */}
      {showForm && (
        <div className="border border-blue-200 rounded-xl p-4 bg-blue-50">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-blue-900">{editingResult ? 'Edit Result' : `Add Result — ${student.first_name} ${student.last_name}`}</p>
            <button onClick={() => setShowForm(false)} className="text-blue-400 hover:text-blue-600"><X className="w-4 h-4" /></button>
          </div>
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Course *</label>
              <select value={form.course_id} onChange={e => setF('course_id', e.target.value)} required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="">Select course...</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Marks Obtained *</label>
                <input type="number" min="0" value={form.marks_obtained} onChange={e => setF('marks_obtained', e.target.value)} required placeholder="0"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Max Marks</label>
                <input type="number" min="1" value={form.max_marks} onChange={e => setF('max_marks', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
              </div>
            </div>

            {/* Live grade preview */}
            {pct !== null && (
              <div className="bg-white rounded-lg px-3 py-2.5 flex items-center justify-between border border-blue-200">
                <div>
                  <p className="text-xs text-gray-500">Live preview</p>
                  <p className="text-base font-bold text-gray-900">{pct.toFixed(1)}% <span className="text-xs font-normal text-gray-500">GPA: {calcGPA(pct).toFixed(2)}</span></p>
                  <div className="mt-1 w-32 bg-gray-100 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${pct >= 75 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                </div>
                <span className={`px-3 py-1.5 rounded-full text-base font-bold ${gradeColor(calcGrade(pct))}`}>{calcGrade(pct)}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Exam Date</label>
              <input type="date" value={form.exam_date} onChange={e => setF('exam_date', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Remarks</label>
              <textarea value={form.remarks} onChange={e => setF('remarks', e.target.value)} rows={2} placeholder="Optional feedback..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white resize-none" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
              <input type="checkbox" checked={form.published} onChange={e => setF('published', e.target.checked)} className="rounded border-gray-300 text-blue-600" />
              Publish immediately (student can see this)
            </label>
            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={createResult.isPending || updateResult.isPending}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                <Save className="w-4 h-4" /> {createResult.isPending || updateResult.isPending ? 'Saving...' : editingResult ? 'Update Result' : 'Save Result'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Results list */}
      {isLoading ? (
        <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" /></div>
      ) : results.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <FileText className="w-10 h-10 mx-auto mb-2 text-gray-200" />
          <p className="text-sm">No results yet. Add the first one above!</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">All results</p>
          {results.map(r => (
            <div key={r.id} className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm">{r.course?.name ?? '—'}</p>
                  <p className="text-xs text-gray-400 font-mono">{r.course?.code}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-sm font-bold ${gradeColor(r.grade)}`}>{r.grade ?? '—'}</span>
                  {role !== 'student' && (
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(r)} className="p-1 hover:bg-blue-50 rounded text-gray-400 hover:text-blue-600"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(r.id)} className="p-1 hover:bg-red-50 rounded text-gray-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className="text-gray-700 font-medium">{r.marks_obtained}/{r.max_marks}</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-600">{r.percentage?.toFixed(1)}%</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-600">GPA: {r.gpa?.toFixed(2)}</span>
              </div>
              <div className="mt-2 bg-gray-100 rounded-full h-1.5">
                <div className={`h-1.5 rounded-full ${barColor(r.percentage ?? 0)}`} style={{ width: `${Math.min(r.percentage ?? 0, 100)}%` }} />
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400">{r.exam_date ? new Date(r.exam_date).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }) : ''}</span>
                {r.published
                  ? <span className="flex items-center gap-1 text-xs text-green-600 font-medium"><CheckCircle className="w-3 h-3" /> Published</span>
                  : role !== 'student'
                    ? <button onClick={() => handlePublish(r.id)} className="flex items-center gap-1 text-xs text-blue-600 hover:underline font-medium"><Send className="w-3 h-3" /> Publish</button>
                    : <span className="flex items-center gap-1 text-xs text-gray-400"><AlertCircle className="w-3 h-3" /> Draft</span>
                }
              </div>
              {r.remarks && <p className="text-xs text-gray-500 mt-1 italic">"{r.remarks}"</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Add / Edit Student Form Modal ──────────────────────────────────────
function StudentFormModal({ student: s, onClose, onSave, isLoading }: { student: Student | null; onClose: () => void; onSave: (d: any) => Promise<void>; isLoading: boolean }) {
  const today = new Date().toISOString().split('T')[0]
  const [f, setF] = useState({
    first_name: s?.first_name ?? '', last_name: s?.last_name ?? '',
    email: s?.email ?? '', phone: s?.phone ?? '',
    enrollment_number: s?.enrollment_number ?? '',
    date_of_birth: s?.date_of_birth ?? '', address: s?.address ?? '',
    city: s?.city ?? '', state: s?.state ?? '',
    postal_code: s?.postal_code ?? '', country: s?.country ?? 'Pakistan',
    guardian_name: s?.guardian_name ?? '', guardian_phone: s?.guardian_phone ?? '',
    status: s?.status ?? 'active', admission_date: s?.admission_date ?? today
  })
  const set = (k: string, v: string) => setF(p => ({ ...p, [k]: v }))

  return (
    <Modal title={s ? `Edit — ${s.first_name} ${s.last_name}` : 'Add New Student'} onClose={onClose} wide>
      <form onSubmit={async e => { e.preventDefault(); await onSave(f) }} className="space-y-5">
        <div><Sec title="Personal information" />
          <G2>
            <Inp label="First Name *" value={f.first_name} onChange={(v: string) => set('first_name', v)} required />
            <Inp label="Last Name *" value={f.last_name} onChange={(v: string) => set('last_name', v)} required />
            <Inp label="Email *" type="email" value={f.email} onChange={(v: string) => set('email', v)} required />
            <Inp label="Phone" value={f.phone} onChange={(v: string) => set('phone', v)} placeholder="+92-300-0000000" />
            <Inp label="Enrollment Number *" value={f.enrollment_number} onChange={(v: string) => set('enrollment_number', v)} required placeholder="STU-2024-001" />
            <Inp label="Date of Birth" type="date" value={f.date_of_birth} onChange={(v: string) => set('date_of_birth', v)} />
          </G2>
        </div>
        <div><Sec title="Address" />
          <G2>
            <div className="sm:col-span-2"><Inp label="Street Address" value={f.address} onChange={(v: string) => set('address', v)} /></div>
            <Inp label="City" value={f.city} onChange={(v: string) => set('city', v)} />
            <Inp label="State / Province" value={f.state} onChange={(v: string) => set('state', v)} />
            <Inp label="Postal Code" value={f.postal_code} onChange={(v: string) => set('postal_code', v)} />
            <Inp label="Country" value={f.country} onChange={(v: string) => set('country', v)} />
          </G2>
        </div>
        <div><Sec title="Guardian" />
          <G2>
            <Inp label="Guardian Name" value={f.guardian_name} onChange={(v: string) => set('guardian_name', v)} />
            <Inp label="Guardian Phone" value={f.guardian_phone} onChange={(v: string) => set('guardian_phone', v)} />
          </G2>
        </div>
        <G2>
          <Sel label="Status" value={f.status} onChange={(v: string) => set('status', v)}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="graduated">Graduated</option>
          </Sel>
          <Inp label="Admission Date" type="date" value={f.admission_date} onChange={(v: string) => set('admission_date', v)} />
        </G2>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={isLoading} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
            {isLoading ? 'Saving...' : s ? 'Update Student' : 'Add Student'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
