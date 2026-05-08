import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { useStudent, useStudentResults, useAttendance } from '../hooks/useData'
import { gradeColor, barColor } from '../utils/grades'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { ArrowLeft, Mail, Phone, MapPin, Calendar, Download, TrendingUp, BarChart3, Award, BookOpen } from 'lucide-react'

export default function StudentDetail() {
  const { id } = useParams<{id: string}>()
  const { data: student, isLoading } = useStudent(id ?? null)
  const { data: results = [] } = useStudentResults(id ?? null)
  const { data: attendance = [] } = useAttendance({ studentId: id })
  const initials = `${student?.first_name?.[0] ?? ''}${student?.last_name?.[0] ?? ''}`.trim() || 'S'
  const published = results.filter(r => r.published)
  const avgGPA = published.length ? (published.reduce((a,r) => a+(r.gpa??0),0)/published.length).toFixed(2) : '0.00'
  const passing = published.filter(r => (r.percentage??0)>=50).length
  const attPresent = attendance.filter((a:any) => a.status==='present').length
  const attRate = attendance.length ? ((attPresent/attendance.length)*100).toFixed(0) : '—'

  const exportTranscript = () => {
    if (!student) return
    const doc = new jsPDF()
    doc.setFillColor(59,130,246); doc.rect(0,0,210,35,'F')
    doc.setTextColor(255,255,255); doc.setFontSize(20); doc.text('Academic Transcript',14,16)
    doc.setFontSize(10); doc.text('SmartGrade — Student Result Management System',14,26)
    doc.setTextColor(0,0,0); doc.setFontSize(12); doc.text('Student Information',14,48)
    doc.setFontSize(10)
    doc.text(`Name: ${student.first_name} ${student.last_name}`,14,58)
    doc.text(`Enrollment No: ${student.enrollment_number}`,14,66)
    doc.text(`Email: ${student.email}`,14,74)
    doc.text(`Cumulative GPA: ${avgGPA}`,120,58)
    doc.text(`Status: ${student.status}`,120,66)
    doc.text(`Generated: ${new Date().toLocaleDateString()}`,120,74)
    autoTable(doc,{
      startY:90,
      head:[['Course','Code','Marks','%','Grade','GPA','Remarks']],
      body: published.map(r=>[r.course?.name??'—',r.course?.code??'—',`${r.marks_obtained??'—'}/${r.max_marks}`,`${r.percentage?.toFixed(1)??'—'}%`,r.grade??'—',r.gpa?.toFixed(2)??'—',r.remarks??'']),
      styles:{fontSize:8}, headStyles:{fillColor:[59,130,246]}, alternateRowStyles:{fillColor:[245,247,250]}
    })
    doc.save(`transcript-${student.enrollment_number}.pdf`)
  }

  if (isLoading) return <div className="flex justify-center py-32"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"/></div>
  if (!student) return <div className="text-center py-20"><p className="text-gray-500">Student not found</p><Link to="/students" className="text-blue-600 text-sm hover:underline mt-2 inline-block">← Back</Link></div>

  const fullName = `${student.first_name} ${student.last_name}`.trim()
  const admissionLabel = student.admission_date
    ? new Date(student.admission_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    : '—'

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link to="/students" className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600"><ArrowLeft className="w-4 h-4"/>Back to Students</Link>
        <button onClick={exportTranscript} className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"><Download className="w-4 h-4"/>Export Transcript PDF</button>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-2xl font-bold">{initials}</div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold text-gray-900">{fullName}</h1>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${student.status==='active'?'bg-green-100 text-green-700':student.status==='graduated'?'bg-blue-100 text-blue-700':'bg-gray-100 text-gray-600'}`}>{student.status}</span>
            </div>
            <p className="font-mono text-gray-500 text-sm mb-2">{student.enrollment_number}</p>
            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
              {student.email && <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-gray-400"/>{student.email}</span>}
              {student.phone && <span className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-gray-400"/>{student.phone}</span>}
              {student.city && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-gray-400"/>{student.city}{student.country?`, ${student.country}`:''}</span>}
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400"/>Admitted {admissionLabel}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[['Cumulative GPA',avgGPA,'bg-purple-500',TrendingUp],['Results',published.length,'bg-blue-500',BarChart3],['Passing',passing,'bg-green-500',Award],['Attendance',`${attRate}${attendance.length?'%':''}` ,'bg-orange-500',BookOpen]].map(([l,v,bg,Icon]:any)=>(
          <div key={String(l)} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
            <div className={`${bg} p-2.5 rounded-lg flex-shrink-0`}><Icon className="w-5 h-5 text-white"/></div>
            <div><p className="text-xs text-gray-500">{l}</p><p className="text-xl font-bold text-gray-900">{v}</p></div>
          </div>
        ))}
      </div>
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="px-5 py-4 border-b border-gray-200"><h2 className="font-semibold text-gray-900">Academic Results</h2></div>
        {published.length === 0 ? <div className="flex flex-col items-center py-12 text-gray-400"><BarChart3 className="w-10 h-10 mb-2 text-gray-200"/><p>No results yet</p></div>
        : <div className="divide-y divide-gray-100">
            {published.map(r=>(
              <div key={r.id} className="px-5 py-4 flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm">{r.course?.name??'—'}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{r.course?.code} • {r.marks_obtained}/{r.max_marks} marks</p>
                  <div className="mt-1.5 w-full bg-gray-100 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${barColor(r.percentage??0)}`} style={{width:`${Math.min(r.percentage??0,100)}%`}}/>
                  </div>
                </div>
                <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                  <div className="text-right"><p className="text-sm font-semibold text-gray-900">{r.percentage?.toFixed(1)}%</p><p className="text-xs text-gray-400">GPA: {r.gpa?.toFixed(2)}</p></div>
                  {r.grade && <span className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${gradeColor(r.grade)}`}>{r.grade}</span>}
                </div>
              </div>
            ))}
          </div>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Student Info</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Email</dt><dd className="text-gray-900 text-right">{student.email || '—'}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Phone</dt><dd className="text-gray-900 text-right">{student.phone || '—'}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">City</dt><dd className="text-gray-900 text-right">{student.city || '—'}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Country</dt><dd className="text-gray-900 text-right">{student.country || '—'}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Admission</dt><dd className="text-gray-900 text-right">{student.admission_date ? new Date(student.admission_date).toLocaleDateString() : '—'}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Status</dt><dd className="text-gray-900 text-right capitalize">{student.status || '—'}</dd></div>
          </dl>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Academic Summary</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Published Results</dt><dd className="text-gray-900 text-right">{published.length}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Average GPA</dt><dd className="text-gray-900 text-right">{avgGPA}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Passing Results</dt><dd className="text-gray-900 text-right">{passing}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Attendance Rate</dt><dd className="text-gray-900 text-right">{attRate}{attendance.length ? '%' : ''}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  )
}
